/**
 * enigmaux — Main Analyzer Orchestrator (v2.0 Deterministic Pipeline)
 *
 * Coordinates deterministic UX evaluation:
 * 1. Deterministic accessibility checks (WCAG 2.2 AA via axe-core / DOM rules)
 * 2. Critical-failure score cap at 49
 * 3. Surface WCAG 3.3.4 (Error Prevention) scope gap
 * 4. Live-DOM finding validator (reject phantom/catch-all selectors, extract outerHTML/styles)
 * 5. Screenshot element crops with severity rings
 * 6. Report generation (HTML deliverable matching v2 reference, JSON export, Markdown tickets)
 *
 * NOTE: AI model calls, synthetic personas, Nielsen heuristics, and composite scores
 * are permanently removed per ENIGMA-UX-V2-PLAN.md.
 */

import { runAccessibilityChecks, checkErrorPrevention } from "./accessibility.js";
import { analyzeTokenConformance } from "./tokens.js";
import { runRuleBookChecks } from "./rule-book.js";
import { generateReport } from "./report-generator.js";
import { cropFindingScreenshot } from "./screenshot.js";

export class Analyzer {
  constructor(options = {}) {
    this.endpoint = options.endpoint || "";
    this.model = options.model || "deterministic-v2";
    this.mode = options.mode || "standard";
    this.onProgress = options.onProgress || (() => {});
    this.cancelled = false;
  }

  /**
   * Run deterministic page analysis
   */
  async analyze(input = {}) {
    const {
      url = "",
      title = "",
      pageData = {},
      screenshot = null,
      timestamp = Date.now(),
      runInPage,
      pageType = "marketing",
      viewport = "Desktop 1440×900"
    } = input;

    this.cancelled = false;

    // Step 1: Run deterministic accessibility checks
    this.reportProgress("accessibility", 20, "Running deterministic accessibility checks...");
    const accessibilityResults = runAccessibilityChecks(pageData, pageData?.axeResults);

    // Merge axe-core passes/violations counts if axeResults provided
    if (pageData?.axeResults) {
      const axe = pageData.axeResults;
      accessibilityResults.wcagViolations = axe.violations || [];
      const axePassCount = Array.isArray(axe.passes)
        ? axe.passes.length
        : typeof axe.passes === "number"
          ? axe.passes
          : accessibilityResults.passCount;
      accessibilityResults.wcagPasses = axePassCount;
      accessibilityResults.wcagIncomplete = axe.incomplete || [];
    }

    // Enforce critical failure cap at 49 (§3.1 and §9 Acceptance Criteria)
    if (accessibilityResults.capped && accessibilityResults.score > 49) {
      accessibilityResults.score = 49;
    }

    // Step 2: Run deterministic Design Token Conformance checks
    this.reportProgress("tokens", 40, "Analyzing design token conformance against sample tokens...");
    const tokenResults = analyzeTokenConformance(pageData);

    // Step 3: Run deterministic Custom Rule Book checks (20 rules)
    this.reportProgress("rules", 60, "Running Custom Rule Book checks...");
    const ruleBookResults = runRuleBookChecks(pageData, { viewport });

    // Step 4: Build candidate findings across all 3 deterministic modules
    this.reportProgress("findings", 75, "Processing actionable finding candidates...");
    const candidateIssues = [];

    if (accessibilityResults?.checks) {
      for (const check of accessibilityResults.checks) {
        if (check.result === "fail" || check.result === "warn") {
          const isCritical = check.id === "focus-visible" || check.critical || check.severity === "critical";
          const severity = isCritical
            ? "critical"
            : check.result === "fail"
              ? "serious"
              : (check.severity || "moderate");

          const finding = {
            id: `a11y-${check.id}`,
            checkId: check.id,
            isAccessibility: true,
            source: "axe-core",
            provenance: "rule — axe-core",
            severity,
            priority: isCritical ? "high" : "medium",
            criterion: check.criterion,
            title: check.name ? (check.id === "focus-visible" ? "Focus outlines are switched off in CSS" : `${check.name}`) : (check.message || "Accessibility Issue"),
            userSummary: check.message || check.question,
            plain: check.id === "focus-visible"
              ? "Tab to this button and nothing changes on screen. Someone using only a keyboard cannot tell what is selected — they are tabbing blind through the page's primary controls."
              : (check.question || check.message),
            description: check.question || check.message,
            selector: check.selector || (check.id === "focus-visible" ? "a, button, [tabindex]" : ""),
            measured: check.measured,
            required: check.required,
            afterFix: check.afterFix,
            whatDesignerDoes: check.whatDesignerDoes || (check.id === "focus-visible"
              ? "Put a visible focus style back on every interactive element and add it to the component library so it cannot be stripped again. Use primary/action-primary so the ring is on-token."
              : check.message),
            gauge: check.gauge || {
              measuredVal: check.measured || "FAIL",
              requiredVal: check.required || "PASS",
              afterFixVal: check.afterFix || "PASS",
            },
            evidence: check.box ? { box: check.box } : (check.details?.box ? { box: check.details.box } : null)
          };

          candidateIssues.push(finding);
        }
      }
    }

    // Include actionable token findings
    if (tokenResults?.findings) {
      for (const f of tokenResults.findings) {
        candidateIssues.push(f);
      }
    }

    // Include actionable rule book findings
    if (ruleBookResults?.findings) {
      for (const f of ruleBookResults.findings) {
        candidateIssues.push(f);
      }
    }

    // Explicitly include WCAG 3.3.4 Error Prevention (Legal, Financial, Data)
    const epCheck = checkErrorPrevention(pageData);
    candidateIssues.push({
      id: "wcag-334",
      checkId: "error-prevention-334",
      isScopeGap: true,
      severity: "not_assessed",
      criterion: epCheck.criterion,
      provenance: "scope gap",
      title: "Error prevention (WCAG 3.3.4) was not checked",
      plain: "For legal, financial, or data-modifying commitments, a user must be able to review what they entered, correct it, and confirm before submission. A single-page audit cannot inspect multi-step application and confirmation screens.",
      gauge: epCheck.gauge || {
        scopeLabel: "SCOPE",
        scopeText: "Pages in the journey audited",
        scopeVal: "1 of 4",
        neededLabel: "NEEDED",
        neededText: "Landing → Details → Application → Confirmation",
        neededVal: "4 of 4"
      },
      whatDesignerDoes: "Audit the full multi-step journey whenever a page leads into a binding submission, payment, or data commitment."
    });

    // Step 5: Validate candidate findings against live DOM (§7.3)
    this.reportProgress("validation", 85, "Validating element selectors against DOM...");
    const validatedIssues = [];
    const rejected = [];

    const GENERIC_SELECTORS = new Set([
      "body", "html", "*", "main", "headings", "text", "none",
      "n/a", "empty", "input, form", "button, a", "nav"
    ]);

    for (const issue of candidateIssues) {
      if (issue.isScopeGap || issue.isPageLevel) {
        // Scope gaps and page-level findings (an absent search bar, a
        // page-wide measurement) have no element to validate. They are still
        // real results and must not be filtered out for lacking a selector.
        validatedIssues.push(issue);
        continue;
      }

      const sel = String(issue.selector || "").trim();

      // Catch-all or missing selector filter (§7.3)
      if (!sel || GENERIC_SELECTORS.has(sel.toLowerCase())) {
        rejected.push({
          id: issue.checkId || issue.id,
          selector: sel || "none",
          reason: "no specific selector offered or catch-all selector"
        });
        continue;
      }

      // If runInPage function available, test live in DOM
      if (typeof runInPage === "function") {
        try {
          const domEvidence = await runInPage((selector) => {
            const el = document.querySelector(selector);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return {
              outerHTML: el.outerHTML.slice(0, 600),
              box: {
                x: Math.round(r.x),
                y: Math.round(r.y + (window.scrollY || 0)),
                w: Math.round(r.width),
                h: Math.round(r.height)
              },
              computed: {
                color: s.color,
                background: s.backgroundColor
              }
            };
          }, sel);

          if (!domEvidence) {
            rejected.push({
              id: issue.checkId || issue.id,
              selector: sel,
              reason: `selector not found in DOM: ${sel}`
            });
            continue;
          }

          issue.evidence = domEvidence;
        } catch {
          // If execution fails, continue with fallback
        }
      }

      validatedIssues.push(issue);
    }

    // Step 5: Deduplicate and sort findings (critical → serious → moderate → not_assessed)
    const sortedIssues = deduplicateIssues(validatedIssues);

    // Step 6: Per-finding screenshot crops (§6)
    if (screenshot) {
      for (const issue of sortedIssues) {
        const box = issue.evidence?.box || issue.box;
        if (box && box.w > 0 && box.h > 0) {
          try {
            issue.cropUrl = await cropFindingScreenshot(
              screenshot,
              box,
              issue.severity === "critical" ? "critical" : issue.severity === "serious" ? "serious" : "moderate"
            );
          } catch {}
        }
      }
    }

    // Step 7: Generate deliverables via v2 report generator
    this.reportProgress("generating", 95, "Generating v2 report deliverables...");
    const report = generateReport({
      url,
      title,
      timestamp,
      viewport,
      pageType,
      accessibilityResults,
      tokenResults,
      ruleBookResults,
      issues: sortedIssues,
      rejected,
      screenshot
    });

    this.reportProgress("complete", 100, "Analysis complete!");
    return report;
  }

  cancel() {
    this.cancelled = true;
  }

  reportProgress(phase, percent, message, data = {}) {
    this.onProgress({ phase, percent, message, ...data });
  }
}

/**
 * Deduplicate issues and sort: Critical → Serious → Moderate → Not assessed
 */
export function deduplicateIssues(issues) {
  if (!issues || issues.length === 0) return [];

  const seen = new Map();
  const severityOrder = { critical: 0, serious: 1, moderate: 2, minor: 3, not_assessed: 4 };

  for (const issue of issues) {
    const key = issue.checkId || issue.id || issue.selector || issue.title;
    if (!seen.has(key)) {
      seen.set(key, { ...issue });
    } else {
      const existing = seen.get(key);
      if ((severityOrder[issue.severity] ?? 9) < (severityOrder[existing.severity] ?? 9)) {
        existing.severity = issue.severity;
      }
      if (issue.cropUrl && !existing.cropUrl) {
        existing.cropUrl = issue.cropUrl;
      }
    }
  }

  return Array.from(seen.values()).sort((a, b) => {
    // 1. Critical first, then serious, moderate, not_assessed
    const sDiff = (severityOrder[a.severity] ?? 2) - (severityOrder[b.severity] ?? 2);
    if (sDiff !== 0) return sDiff;

    // 2. Rule-based first
    const isRuleA = a.source === "axe-core" || a.isAccessibility;
    const isRuleB = b.source === "axe-core" || b.isAccessibility;
    if (isRuleA && !isRuleB) return -1;
    if (!isRuleA && isRuleB) return 1;

    return 0;
  });
}
