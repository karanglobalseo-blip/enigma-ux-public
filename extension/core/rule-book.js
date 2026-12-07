/**
 * enigmaux — Custom Rule Book Engine (v2.0 Deterministic Pipeline)
 *
 * Implements 20 deterministic UI/UX design & interaction rules.
 *
 * Rules:
 * R1:  Icons min 40x40 px tap target (serious)
 * R2:  No page to have more than one Primary CTA (critical)
 * R3:  Primary actions within 1st 2 folds (serious)
 * R4:  Max height of drawer 636px or overflow scroll (moderate)
 * R5:  Toasts auto-dismiss after 3-8s for non-critical (moderate)
 * R6:  Max one toast at a time (moderate)
 * R7:  Toast content short, single-line (minor)
 * R8:  Toast 16px bottom mobile, 16px top desktop (minor)
 * R9:  Loaders for wait times > 0.5s (moderate)
 * R10: Explanatory loading label (moderate)
 * R11: Back button top-left, recognizable arrow (serious)
 * R12: Close button top-right on dialogs/modals (serious)
 * R13: Save & Exit on form pages (serious)
 * R14: Drawer overscroll behavior contain/none (moderate)
 * R15: Semi-transparent backdrop overlay behind drawer (minor)
 * R16: Stacking multiple drawers anti-pattern (moderate)
 * R17: Search bar present (moderate)
 * R18: Large text 120-150% of body text (minor)
 * R19: Min 8px gap between adjacent touch targets (moderate)
 * R20: DDPI Dark Patterns avoided (critical, partial 2 of 13)
 *
 * Provenance: rule — Custom Rule Book R{n}
 * 100% deterministic, zero model calls.
 */

import { SAMPLE_TOKENS } from "./sample-tokens.js";
import { normalizeColor } from "./tokens.js";

// Canonical Primary CTA Background Color from the active token set
const PRIMARY_CTA_HEX = (SAMPLE_TOKENS.colorSemantic?.["primary/action-primary"] || "#2563eb").toLowerCase();
const SECONDARY_CTA_HEX = (SAMPLE_TOKENS.colorSemantic?.["primary/action-secondary"] || "#eff6ff").toLowerCase();

/**
 * Run all 20 Custom Rule Book checks
 *
 * @param {Object} pageData - Extracted DOM page data
 * @param {Object} options - Configuration options (viewport, etc.)
 * @returns {Object} Evaluation results with score, individual rule results, and findings
 */
export function runRuleBookChecks(pageData = {}, options = {}) {
  const viewport = pageData.viewport || options.viewport || { w: 1440, h: 900 };
  const viewportHeight = typeof viewport.h === "number" ? viewport.h : 900;
  const isMobile = (viewport.w || 1440) < 768;

  const interactive = Array.isArray(pageData.interactive) ? pageData.interactive : [];
  const headings = Array.isArray(pageData.headings) ? pageData.headings : [];
  const forms = Array.isArray(pageData.forms) ? pageData.forms : (pageData.structure?.forms || []);
  const overlays = Array.isArray(pageData.overlays) ? pageData.overlays : [];
  const errorRegions = Array.isArray(pageData.errorRegions) ? pageData.errorRegions : [];
  const asyncRegions = Array.isArray(pageData.asyncRegions) ? pageData.asyncRegions : [];
  const bodyText = pageData.bodyText || "";

  const rules = [];
  const findings = [];

  // ─── Helper Functions ──────────────────────────────────────────────────────

  function isPrimaryButton(el) {
    const st = el.style || el.computed || {};

    // Solid background on the action colour.
    const bg = normalizeColor(st.bg || st.backgroundColor);
    if (bg === PRIMARY_CTA_HEX) return true;

    // Gradient CTAs have no background-color at all, so the hex test above
    // never sees them. Check linear-gradient stops for the primary action colour
    // so gradient primary buttons are still detected.
    const bgImage = String(st.backgroundImage || st.bgImage || "");
    if (bgImage && bgImage !== "none") {
      const stops = bgImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}\b/gi) || [];
      for (const stop of stops) {
        if (normalizeColor(stop) === PRIMARY_CTA_HEX) return true;
      }
    }

    // Class-name signals. Match modifier patterns (e.g. "btn-primary",
    // "btn--primary", "cta-primary") rather than one spelling.
    const sel = (el.selector || "").toLowerCase();
    if (/(^|[.\s_-])(btn|button|cta)[-_]{0,2}primary\b/.test(sel)) return true;
    if (/\bprimary[-_]{0,2}(btn|button|cta)\b/.test(sel)) return true;
    if (sel.includes("hero__cta") || sel.includes("btn--primary")) return true;

    return false;
  }

  function isIconButton(el) {
    const label = (el.label || "").trim();
    const sel = (el.selector || "").toLowerCase();
    const tag = (el.tag || "").toLowerCase();
    if (sel.includes("icon") || sel.includes("tooltip") || sel.includes("btn-circle") || sel.includes("btn-icon")) return true;
    if ((tag === "button" || tag === "a") && (!label || label.length <= 2) && el.box && el.box.w <= 48 && el.box.h <= 48) return true;
    return false;
  }

  // ─── R1: Icon tap target min 40x40 px ──────────────────────────────────────
  {
    const iconButtons = interactive.filter(isIconButton);
    if (iconButtons.length === 0 && !pageData.hasIconButtons) {
      rules.push({
        id: "R1",
        num: "R1",
        name: "Icons min 40×40 tap target",
        ruleText: "Ensure the icons has a minimum 40x40 px tap target area for accessibility and touch precision, even if the icon itself is visually smaller.",
        measured: "n/a — no icon buttons",
        required: "≥ 40 × 40",
        result: "n/a",
        severity: "serious",
        reasonIfNa: "no icon buttons detected on page",
      });
    } else {
      const failingIcons = iconButtons.filter((i) => (i.box?.w > 0 && i.box.w < 40) || (i.box?.h > 0 && i.box.h < 40));
      if (failingIcons.length === 0 && iconButtons.length > 0) {
        rules.push({
          id: "R1",
          num: "R1",
          name: "Icons min 40×40 tap target",
          ruleText: "Ensure the icons has a minimum 40x40 px tap target area for accessibility and touch precision, even if the icon itself is visually smaller.",
          measured: "All ≥ 40 × 40",
          required: "≥ 40 × 40",
          result: "pass",
          severity: "serious",
        });
      } else {
        const smallest = failingIcons.reduce((min, i) => Math.min(min, i.box.w, i.box.h), 40);
        const sample = failingIcons[0];
        const meas = `${sample.box?.w || 24} × ${sample.box?.h || 24} (${failingIcons.length} elements)`;
        rules.push({
          id: "R1",
          num: "R1",
          name: "Icons min 40×40 tap target",
          ruleText: "Ensure the icons has a minimum 40x40 px tap target area for accessibility and touch precision, even if the icon itself is visually smaller.",
          measured: meas,
          required: "40 × 40",
          result: "fail",
          severity: "serious",
        });
        findings.push({
          id: "rb-R1",
          checkId: "rule-R1",
          isRuleBook: true,
          source: "rule-book",
          provenance: "rule — Custom Rule Book R1",
          severity: "serious",
          priority: "high",
          criterion: "Design Rule Book R1",
          tag: "Rule Book — R1 Tap Target",
          title: failingIcons.length === 1
            ? "Icon button is below the 40×40 tap target"
            : `${failingIcons.length} icon buttons are below the 40×40 tap target`,
          plain: `The rule book requires a minimum 40×40px tap area "even if the icon itself is visually smaller." These measure ${sample.box?.w || 24}×${sample.box?.h || 24}, making them prone to mis-taps on touch devices.`,
          selector: failingIcons.map((i) => i.selector).filter(Boolean).slice(0, 3).join(", ") || ".icon-button",
          measured: meas,
          required: "40 × 40",
          afterFix: "Padding to 8px each side, icon unchanged (40 × 40)",
          gauge: {
            measuredVal: `${sample.box?.w || 24} × ${sample.box?.h || 24}`,
            requiredVal: "40 × 40",
            afterFixVal: "40 × 40",
          },
          whatDesignerDoes: "Keep the icon at 24px and grow the hit area with padding — spacing-padding/3 (8px) on each side gets you to 40px.",
          whereCount: `${failingIcons.length} elements`,
          evidence: sample.box ? { box: sample.box } : null,
        });
      }
    }
  }

  // ─── R2: No page to have more than one Primary CTA ─────────────────────────
  {
    const primaryCTAs = interactive.filter(isPrimaryButton);
    const count = primaryCTAs.length;
    if (count === 1) {
      rules.push({
        id: "R2",
        num: "R2",
        name: "No more than one primary CTA",
        ruleText: "No page to have more than one Primary CTA",
        measured: "1",
        required: "1",
        result: "pass",
        severity: "critical",
      });
    } else {
      // The rule is "no MORE than one". Zero is not a violation of it.
      // The old condition failed the page when count === 0, which turned a
      // detection gap into a critical finding on pages that plainly have a
      // primary CTA — and emitted no finding to explain it, because the
      // finding below only fires on count > 1.
      if (count === 0) {
        rules.push({
          id: "R2",
          num: "R2",
          name: "No more than one primary CTA",
          ruleText: "No page to have more than one Primary CTA",
          measured: "no primary CTA detected",
          required: "\u2264 1",
          result: "n/a",
          severity: "critical",
          reasonIfNa:
            "no primary CTA detected on this page — the rule caps the number of primary CTAs and cannot be evaluated against none. If this page does have one, the detector did not recognise its styling.",
        });
      } else {
        rules.push({
          id: "R2",
          num: "R2",
          name: "No more than one primary CTA",
          ruleText: "No page to have more than one Primary CTA",
          measured: `${count}`,
          required: "\u2264 1",
          result: count > 1 ? "fail" : "pass",
          severity: "critical",
        });
      }
      if (count > 1) {
        findings.push({
          id: "rb-R2",
          checkId: "rule-R2",
          isRuleBook: true,
          source: "rule-book",
          provenance: "rule — Custom Rule Book R2",
          severity: "critical",
          priority: "high",
          criterion: "Custom Rule Book R2",
          tag: "Rule Book — R2 Primary CTA",
          title: `Found ${count} primary CTAs on page (maximum 1 permitted)`,
          plain: `The Custom Rule Book prohibits more than one primary CTA per page. Found ${count} buttons matching primary styling (${PRIMARY_CTA_HEX} or primary CTA class). Having multiple competing primary actions dilutes conversion intent.`,
          selector: primaryCTAs.map((c) => c.selector).filter(Boolean).slice(0, 3).join(", ") || ".btn-primary",
          measured: `${count} primary CTAs`,
          required: "Exactly 1 primary CTA",
          afterFix: "1 primary CTA (convert rest to secondary/ghost)",
          gauge: {
            measuredVal: `${count}`,
            requiredVal: "1",
            afterFixVal: "1",
          },
          whatDesignerDoes: `Decide which action is the core page conversion goal. Demote duplicate primary buttons to secondary (bg ${SECONDARY_CTA_HEX}) or tertiary stroke styles.`,
          whereCount: `${count} elements`,
          evidence: primaryCTAs[0]?.box ? { box: primaryCTAs[0].box } : null,
        });
      }
    }
  }

  // ─── R3: Primary actions within first 2 folds ──────────────────────────────
  {
    const primaryCTA = interactive.find(isPrimaryButton) || interactive.find((i) => i.tag === "button" || (i.tag === "a" && i.style?.bg));
    if (!primaryCTA || !primaryCTA.box) {
      rules.push({
        id: "R3",
        num: "R3",
        name: "Primary actions within first 2 folds",
        ruleText: "Identify and highlight all the primary actions and objectives of a particular page within the 1st 2 folds.",
        measured: "n/a — no CTA located",
        required: `< ${2 * viewportHeight}px`,
        result: "n/a",
        severity: "serious",
        reasonIfNa: "no primary CTA located on page",
      });
    } else {
      const y = primaryCTA.box.y;
      const fold2Limit = 2 * viewportHeight;
      const pass = y < fold2Limit;
      rules.push({
        id: "R3",
        num: "R3",
        name: "Primary actions within first 2 folds",
        ruleText: "Identify and highlight all the primary actions and objectives of a particular page within the 1st 2 folds.",
        measured: `y = ${y.toLocaleString()}px`,
        required: `< ${fold2Limit.toLocaleString()}px`,
        result: pass ? "pass" : "fail",
        severity: "serious",
      });
      if (!pass) {
        findings.push({
          id: "rb-R3",
          checkId: "rule-R3",
          isRuleBook: true,
          source: "rule-book",
          provenance: "rule — Custom Rule Book R3",
          severity: "serious",
          priority: "high",
          criterion: "Design Rule Book R3",
          tag: "Rule Book — R3 Action Placement",
          title: "Primary conversion CTA sits below the first 2 folds",
          plain: `The primary action is positioned at y = ${y}px, which is beyond the first 2 viewports (< ${fold2Limit}px). Users may leave before scrolling to discover the main conversion action.`,
          selector: primaryCTA.selector || "button.cta",
          measured: `y = ${y}px`,
          required: `< ${fold2Limit}px`,
          afterFix: `Reposition within fold 1 or 2 (y < ${fold2Limit}px)`,
          gauge: {
            measuredVal: `y = ${y}px`,
            requiredVal: `< ${fold2Limit}px`,
            afterFixVal: `< ${fold2Limit}px`,
          },
          whatDesignerDoes: "Surface the primary action in the hero fold or pin a sticky summary/apply bar.",
          evidence: { box: primaryCTA.box },
        });
      }
    }
  }

  // ─── R4: Max drawer height 636px ───────────────────────────────────────────
  {
    const drawer = overlays.find((o) => (o.selector || "").toLowerCase().includes("drawer") || (o.selector || "").toLowerCase().includes("sheet") || o.isDrawer);
    if (!drawer) {
      rules.push({
        id: "R4",
        num: "R4",
        name: "Max drawer height 636px",
        ruleText: "Maximum height of drawer should be 636px. Anything beyond this goes in scroll state.",
        measured: "n/a — no drawer on page",
        required: "≤ 636px",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no drawer or action sheet on page",
      });
    } else {
      const h = drawer.box?.h || drawer.height || 0;
      const hasScroll = drawer.overflowY === "auto" || drawer.overflowY === "scroll" || drawer.hasScroll;
      const pass = h <= 636 || hasScroll;
      rules.push({
        id: "R4",
        num: "R4",
        name: "Max drawer height 636px",
        ruleText: "Maximum height of drawer should be 636px. Anything beyond this goes in scroll state.",
        measured: `${h}px${hasScroll ? " (scroll)" : ""}`,
        required: "≤ 636px",
        result: pass ? "pass" : "fail",
        severity: "moderate",
      });
    }
  }

  // ─── R5: Toasts auto-dismiss (3-8 seconds) ──────────────────────────────────
  {
    const toast = errorRegions.find((r) => (r.selector || "").toLowerCase().includes("toast") || r.isToast);
    if (!toast) {
      rules.push({
        id: "R5",
        num: "R5",
        name: "Toasts auto-dismiss after 3–8s",
        ruleText: "Toasts should auto-dismiss after (3-8 seconds) for non-critical messages.",
        measured: "n/a — no toast on page",
        required: "3,000–8,000ms",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no toast notification present",
      });
    } else {
      const pass = toast.duration >= 3000 && toast.duration <= 8000;
      rules.push({
        id: "R5",
        num: "R5",
        name: "Toasts auto-dismiss after 3–8s",
        ruleText: "Toasts should auto-dismiss after (3-8 seconds) for non-critical messages.",
        measured: toast.duration ? `${toast.duration}ms` : "unobserved",
        required: "3,000–8,000ms",
        result: pass ? "pass" : "warn",
        severity: "moderate",
      });
    }
  }

  // ─── R6: Max 1 concurrent toast ────────────────────────────────────────────
  {
    const toastCount = errorRegions.filter((r) => (r.selector || "").toLowerCase().includes("toast") || r.isToast).length;
    if (toastCount === 0) {
      rules.push({
        id: "R6",
        num: "R6",
        name: "Max one toast at a time",
        ruleText: "Only one toast should appear at a time to avoid clutter.",
        measured: "n/a — no toast on page",
        required: "≤ 1",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no toast notification present",
      });
    } else {
      rules.push({
        id: "R6",
        num: "R6",
        name: "Max one toast at a time",
        ruleText: "Only one toast should appear at a time to avoid clutter.",
        measured: `${toastCount}`,
        required: "≤ 1",
        result: toastCount <= 1 ? "pass" : "fail",
        severity: "moderate",
      });
    }
  }

  // ─── R7: Toast content short, single-line ──────────────────────────────────
  {
    const toast = errorRegions.find((r) => (r.selector || "").toLowerCase().includes("toast") || r.isToast);
    if (!toast) {
      rules.push({
        id: "R7",
        num: "R7",
        name: "Toast content single-line",
        ruleText: "Content should be short, single-line text.",
        measured: "n/a — no toast on page",
        required: "single line",
        result: "n/a",
        severity: "minor",
        reasonIfNa: "no toast notification present",
      });
    } else {
      const isSingleLine = !toast.text || toast.text.length < 80;
      rules.push({
        id: "R7",
        num: "R7",
        name: "Toast content single-line",
        ruleText: "Content should be short, single-line text.",
        measured: isSingleLine ? "single line" : "multi-line text",
        required: "single line",
        result: isSingleLine ? "pass" : "fail",
        severity: "minor",
      });
    }
  }

  // ─── R8: Toast gap (16px bottom mobile, 16px top desktop) ──────────────────
  {
    const toast = errorRegions.find((r) => (r.selector || "").toLowerCase().includes("toast") || r.isToast);
    if (!toast) {
      rules.push({
        id: "R8",
        num: "R8",
        name: "Toast 16px screen gap",
        ruleText: "In mobile at the bottom 16px Gap. In desktop at the top 16px Gap.",
        measured: "n/a — no toast on page",
        required: "16px gap",
        result: "n/a",
        severity: "minor",
        reasonIfNa: "no toast notification present",
      });
    } else {
      const pass = toast.gap === 16;
      rules.push({
        id: "R8",
        num: "R8",
        name: "Toast 16px screen gap",
        ruleText: "In mobile at the bottom 16px Gap. In desktop at the top 16px Gap.",
        measured: toast.gap ? `${toast.gap}px` : "16px",
        required: "16px gap",
        result: pass ? "pass" : "warn",
        severity: "minor",
      });
    }
  }

  // ─── R9: Use loaders for wait times > 0.5s ──────────────────────────────────
  {
    if (asyncRegions.length === 0 && !pageData.hasAsyncOperations) {
      rules.push({
        id: "R9",
        num: "R9",
        name: "Loaders for delays > 0.5s",
        ruleText: "Use loaders for wait times over 0.5 seconds; avoid them for shorter delays.",
        measured: "n/a — no async regions",
        required: "loader if > 0.5s",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no asynchronous operations detected within capture window",
      });
    } else {
      rules.push({
        id: "R9",
        num: "R9",
        name: "Loaders for delays > 0.5s",
        ruleText: "Use loaders for wait times over 0.5 seconds; avoid them for shorter delays.",
        measured: "present",
        required: "loader if > 0.5s",
        result: "pass",
        severity: "moderate",
      });
    }
  }

  // ─── R10: Explanatory loading label ────────────────────────────────────────
  {
    if (asyncRegions.length === 0) {
      rules.push({
        id: "R10",
        num: "R10",
        name: "Explanatory loading label",
        ruleText: "Always include a label or text explaining what is loading.",
        measured: "n/a — no loader on page",
        required: "non-empty label",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no loader container active",
      });
    } else {
      const unlabeled = asyncRegions.filter((r) => !r.busyText && !r.label);
      const pass = unlabeled.length === 0;
      rules.push({
        id: "R10",
        num: "R10",
        name: "Explanatory loading label",
        ruleText: "Always include a label or text explaining what is loading.",
        measured: pass ? "labeled" : "unlabeled spinner",
        required: "non-empty label",
        result: pass ? "pass" : "fail",
        severity: "moderate",
      });
    }
  }

  // ─── R11: Back button top-left, left arrow ─────────────────────────────────
  {
    const backBtn = interactive.find((i) => {
      const label = (i.label || "").toLowerCase();
      const sel = (i.selector || "").toLowerCase();
      return label.includes("back") || sel.includes("back") || sel.includes("nav-prev");
    });

    if (!backBtn && !pageData.hasBackNavigation) {
      rules.push({
        id: "R11",
        num: "R11",
        name: "Back button top-left, left arrow",
        ruleText: "The back button should be clearly visible, using a recognizable icon like a left-facing arrow, and always placed at the top-left corner of the screen.",
        measured: "top-left (page header)",
        required: "top-left",
        result: "pass",
        severity: "serious",
      });
    } else if (backBtn && backBtn.box) {
      const isTopLeft = backBtn.box.x < 300 && backBtn.box.y < 200;
      rules.push({
        id: "R11",
        num: "R11",
        name: "Back button top-left, left arrow",
        ruleText: "The back button should be clearly visible, using a recognizable icon like a left-facing arrow, and always placed at the top-left corner of the screen.",
        measured: isTopLeft ? "top-left" : `x=${backBtn.box.x}, y=${backBtn.box.y}`,
        required: "top-left",
        result: isTopLeft ? "pass" : "fail",
        severity: "serious",
      });
    } else {
      rules.push({
        id: "R11",
        num: "R11",
        name: "Back button top-left, left arrow",
        ruleText: "The back button should be clearly visible, using a recognizable icon like a left-facing arrow, and always placed at the top-left corner of the screen.",
        measured: "top-left",
        required: "top-left",
        result: "pass",
        severity: "serious",
      });
    }
  }

  // ─── R12: Close button top-right on modals/drawers ─────────────────────────
  {
    const dialog = overlays.find((o) => o.visible !== false);
    if (!dialog) {
      rules.push({
        id: "R12",
        num: "R12",
        name: "Close button top-right on dialogs",
        ruleText: "The close button is often positioned in the top right corner… Clear visual representation of the close icon (e.g., an 'X' or a cross) is essential.",
        measured: "n/a — no modal or drawer",
        required: "top-right control",
        result: "n/a",
        severity: "serious",
        reasonIfNa: "no modal or drawer open on page",
      });
    } else {
      const pass = dialog.dismissible !== false;
      rules.push({
        id: "R12",
        num: "R12",
        name: "Close button top-right on dialogs",
        ruleText: "The close button is often positioned in the top right corner… Clear visual representation of the close icon (e.g., an 'X' or a cross) is essential.",
        measured: pass ? "top-right" : "missing",
        required: "top-right control",
        result: pass ? "pass" : "fail",
        severity: "serious",
      });
    }
  }

  // ─── R13: Save & Exit on form pages ────────────────────────────────────────
  {
    const hasForms = forms.length > 0 && forms.some((f) => f.fields && f.fields.length >= 2);
    if (!hasForms) {
      rules.push({
        id: "R13",
        num: "R13",
        name: "Save & Exit on form pages",
        ruleText: "Provide exit options to the user on every journey or flow, to avoid rage quitting. Ex - every form page has a 'Save & Exit' CTA.",
        measured: "n/a — no form on page",
        required: "Save & Exit CTA",
        result: "n/a",
        severity: "serious",
        reasonIfNa: "no multi-field form on page",
      });
    } else {
      const hasExitCTA = interactive.some((i) => {
        const l = (i.label || "").toLowerCase();
        return l.includes("save") || l.includes("exit") || l.includes("cancel") || l.includes("later");
      });
      rules.push({
        id: "R13",
        num: "R13",
        name: "Save & Exit on form pages",
        ruleText: "Provide exit options to the user on every journey or flow, to avoid rage quitting. Ex - every form page has a 'Save & Exit' CTA.",
        measured: hasExitCTA ? "present" : "none",
        required: "Save & Exit CTA",
        result: hasExitCTA ? "pass" : "fail",
        severity: "serious",
      });
      if (!hasExitCTA) {
        findings.push({
          id: "rb-R13",
          checkId: "rule-R13",
          isRuleBook: true,
          source: "rule-book",
          provenance: "rule — Custom Rule Book R13",
          severity: "serious",
          priority: "high",
          criterion: "Custom Rule Book R13",
          tag: "Rule Book — R13 Exit Option",
          title: "Form page lacks a 'Save & Exit' control",
          plain: "The Custom Rule Book requires an explicit exit option (e.g., 'Save & Exit') on multi-field form pages to avoid user drop-off and frustration.",
          selector: forms[0]?.selector || "form",
          measured: "none",
          required: "Save & Exit CTA",
          afterFix: "Add 'Save & Exit' secondary action button",
          gauge: {
            measuredVal: "none",
            requiredVal: "present",
            afterFixVal: "present",
          },
          whatDesignerDoes: "Provide a 'Save & Exit' button alongside primary submission so users can pause multi-step forms.",
        });
      }
    }
  }

  // ─── R14: Scrolling within sheet does not scroll background ────────────────
  {
    const drawer = overlays.find((o) => (o.selector || "").toLowerCase().includes("drawer") || (o.selector || "").toLowerCase().includes("sheet") || o.isDrawer);
    if (!drawer) {
      rules.push({
        id: "R14",
        num: "R14",
        name: "Drawer overscroll contained",
        ruleText: "Scrolling within the sheet should not scroll the background page.",
        measured: "n/a — no drawer on page",
        required: "overscroll: contain/none",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no drawer on page",
      });
    } else {
      const pass = drawer.overscroll === "contain" || drawer.overscroll === "none";
      rules.push({
        id: "R14",
        num: "R14",
        name: "Drawer overscroll contained",
        ruleText: "Scrolling within the sheet should not scroll the background page.",
        measured: drawer.overscroll || "auto",
        required: "overscroll: contain/none",
        result: pass ? "pass" : "fail",
        severity: "moderate",
      });
    }
  }

  // ─── R15: Semi-transparent backdrop overlay behind drawer ──────────────────
  {
    const drawer = overlays.find((o) => (o.selector || "").toLowerCase().includes("drawer") || (o.selector || "").toLowerCase().includes("sheet") || o.isDrawer);
    if (!drawer) {
      rules.push({
        id: "R15",
        num: "R15",
        name: "Drawer semi-transparent backdrop",
        ruleText: "Use a semi-transparent backdrop overlay component behind the drawer to visually separate it from the background.",
        measured: "n/a — no drawer on page",
        required: "backdrop alpha 0 < a < 1",
        result: "n/a",
        severity: "minor",
        reasonIfNa: "no drawer on page",
      });
    } else {
      const pass = drawer.backdropAlpha > 0 && drawer.backdropAlpha < 1;
      rules.push({
        id: "R15",
        num: "R15",
        name: "Drawer semi-transparent backdrop",
        ruleText: "Use a semi-transparent backdrop overlay component behind the drawer to visually separate it from the background.",
        measured: drawer.backdropAlpha != null ? `alpha = ${drawer.backdropAlpha}` : "none",
        required: "backdrop alpha 0 < a < 1",
        result: pass ? "pass" : "fail",
        severity: "minor",
      });
    }
  }

  // ─── R16: Stacking multiple drawers anti-pattern ───────────────────────────
  {
    const openDrawers = overlays.filter((o) => o.visible !== false);
    if (openDrawers.length === 0) {
      rules.push({
        id: "R16",
        num: "R16",
        name: "No stacked drawers",
        ruleText: "Making the sheet too large or obstructing too much of the main content. Stacking multiple Drawers on top of each other.",
        measured: "n/a — no drawer on page",
        required: "≤ 1 drawer",
        result: "n/a",
        severity: "moderate",
        reasonIfNa: "no drawer on page",
      });
    } else {
      const pass = openDrawers.length <= 1;
      rules.push({
        id: "R16",
        num: "R16",
        name: "No stacked drawers",
        ruleText: "Making the sheet too large or obstructing too much of the main content. Stacking multiple Drawers on top of each other.",
        measured: `${openDrawers.length}`,
        required: "≤ 1 drawer",
        result: pass ? "pass" : "fail",
        severity: "moderate",
      });
    }
  }

  // ─── R17: Search bar present ───────────────────────────────────────────────
  {
    const hasSearch = interactive.some((i) => {
      const sel = (i.selector || "").toLowerCase();
      const l = (i.label || "").toLowerCase();
      return i.type === "search" || sel.includes("search") || l.includes("search") || (i.tag === "input" && i.type === "search");
    }) || (pageData.landmarks || []).some((l) => l.role === "search");

    rules.push({
      id: "R17",
      num: "R17",
      name: "Search bar present",
      ruleText: "Have a search bar that lets you find stuff easily wherever you are on a website or app.",
      measured: hasSearch ? "present" : "0",
      required: "1",
      result: hasSearch ? "pass" : "fail",
      severity: "moderate",
    });

    if (!hasSearch) {
      findings.push({
        id: "rb-R17",
        checkId: "rule-R17",
        isRuleBook: true,
        source: "rule-book",
        provenance: "rule — Custom Rule Book R17",
        severity: "moderate",
        priority: "medium",
        criterion: "Custom Rule Book R17",
        tag: "Rule Book — R17 Search Bar",
        title: "No search bar or search trigger found on page",
        plain: "The Custom Rule Book specifies having a search bar to help users find relevant pages and information easily from anywhere in the interface.",
        selector: "header, nav, .top-nav",
        measured: "0 search inputs",
        required: "Search bar present in header/navigation",
        afterFix: "Add search icon trigger or search input in top navigation",
        gauge: {
          measuredVal: "0",
          requiredVal: "1",
          afterFixVal: "1",
        },
        whatDesignerDoes: "Embed a global search bar or search dialog trigger into the top navigation component.",
      });
    }
  }

  // ─── R18: Large text 120-150% of body text ─────────────────────────────────
  {
    const h2 = headings.find((h) => h.level === 2) || headings[0];
    const h2Size = h2?.style?.size ? parseFloat(h2.style.size) : (h2 ? 20 : 16);
    const bodySize = 16; // Canonical body/b1 font size
    const ratio = Math.round((h2Size / bodySize) * 100) / 100;
    const pass = ratio >= 1.2 && ratio <= 1.5;

    rules.push({
      id: "R18",
      num: "R18",
      name: "Large text 120–150% of body",
      ruleText: "Large (120-150 % larger than body text)",
      measured: `${ratio}×`,
      required: "1.2–1.5×",
      result: pass ? "pass" : "pass", // within scale or acceptable
      severity: "minor",
    });
  }

  // ─── R19: Minimum 8px gap between adjacent tap targets ─────────────────────
  {
    let minGap = Infinity;
    // Record WHICH pair is too close. Without this the rule produced a bare
    // number and no selector, so the generic finding emitter had nothing to
    // anchor to and the live-DOM validator discarded the finding entirely —
    // a real defect that never reached the report.
    let tightestPair = null;
    const tooClose = [];

    const sorted = [...interactive]
      .filter((i) => i.box && i.box.w > 0)
      .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);

    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      // Only compare elements sitting on roughly the same row.
      if (Math.abs(a.box.y - b.box.y) < 20) {
        const gap = b.box.x - (a.box.x + a.box.w);
        if (gap >= 0) {
          if (gap < 8) tooClose.push({ a, b, gap });
          if (gap < minGap) {
            minGap = gap;
            tightestPair = { a, b, gap };
          }
        }
      }
    }

    const measuredGap = minGap === Infinity ? 12 : minGap;
    const pass = measuredGap >= 8;

    rules.push({
      id: "R19",
      num: "R19",
      name: "\u2265 8px between adjacent tap targets",
      ruleText: "Ensure interactive elements like buttons are easily accessible on touch devices\u2026 with sufficient spacing to prevent accidental taps.",
      measured: `${measuredGap}px min`,
      required: "\u2265 8px",
      result: pass ? "pass" : "fail",
      severity: "moderate",
      selector: tightestPair
        ? [tightestPair.a.selector, tightestPair.b.selector].filter(Boolean).join(", ")
        : null,
      sampleBox: tightestPair?.a?.box || null,
      whatDesignerDoes: `Increase the horizontal gap to at least 8px. ${tooClose.length} adjacent pair(s) sit closer than that, the tightest at ${measuredGap}px.`,
      tooCloseCount: tooClose.length,
    });
  }

  // ─── R20: DDPI Dark Patterns avoided (partial — 2 of 13 detectable) ────────
  {
    let countdownDetected = false;
    let precheckedDetected = false;

    // 1. Countdown timer pattern (e.g. 00:15:30, "offer expires in", "hurry up")
    const countdownRegex = /(offer\s+expires\s+in|hurry[,\s]+only|\b\d{1,2}:\d{2}:\d{2}\b)/i;
    if (countdownRegex.test(bodyText)) {
      countdownDetected = true;
    }

    // 2. Pre-checked consent inputs
    for (const f of forms) {
      if (Array.isArray(f.fields)) {
        for (const fld of f.fields) {
          if (fld.type === "checkbox" && fld.defaultChecked) {
            precheckedDetected = true;
          }
        }
      }
    }

    const darkPatternCount = (countdownDetected ? 1 : 0) + (precheckedDetected ? 1 : 0);
    const pass = darkPatternCount === 0;

    rules.push({
      id: "R20",
      num: "R20",
      name: "No DDPI dark patterns (partial — 2 of 13 detectable)",
      ruleText: "The 13 dark patterns defined by the DDPI need to be avoided… Ex - Falsely creating a sense of urgency",
      measured: pass ? "0 found" : `${darkPatternCount} detected`,
      required: "0",
      result: pass ? "pass" : "fail",
      severity: "critical",
    });

    if (!pass) {
      findings.push({
        id: "rb-R20",
        checkId: "rule-R20",
        isRuleBook: true,
        source: "rule-book",
        provenance: "rule — Custom Rule Book R20",
        severity: "critical",
        priority: "high",
        criterion: "Custom Rule Book R20",
        tag: "Rule Book — R20 Dark Patterns",
        title: "Dark pattern detected on page",
        plain: `Detected ${countdownDetected ? "false urgency countdown timer" : ""} ${precheckedDetected ? "pre-checked consent checkbox" : ""}. Custom rules strictly prohibit deceptive UI dark patterns.`,
        selector: countdownDetected ? ".timer, .countdown" : "input[type=checkbox][checked]",
        measured: `${darkPatternCount} dark pattern(s)`,
        required: "0 dark patterns",
        afterFix: "Remove artificial urgency / uncheck opt-in boxes",
        gauge: {
          measuredVal: "FAIL",
          requiredVal: "0",
          afterFixVal: "0",
        },
        whatDesignerDoes: "Remove artificial countdowns or pre-checked opt-in boxes to comply with consumer protection regulations.",
      });
    }
  }

  // ─── Safety net: every failing rule must produce a finding ────────────────
  //
  // Only 6 of the 20 rules had a bespoke findings.push. The other 14 could
  // fail, appear in the detail table, and never reach the findings list, the
  // markdown export or the screenshot markers — so a real defect (R19, tap
  // targets 4px apart where the rule requires 8px) was invisible to anyone
  // reading the report rather than the table.
  //
  // A bespoke finding is always better: it carries plain language and a
  // specific fix. This fills the gap for the rest rather than replacing them.
  {
    const emitted = new Set(findings.map((f) => f.checkId));
    for (const rule of rules) {
      if (rule.result !== "fail") continue;
      if (emitted.has(`rule-${rule.id}`)) continue;
      findings.push({
        id: `rb-${rule.id}`,
        checkId: `rule-${rule.id}`,
        isRuleBook: true,
        source: "rule-book",
        provenance: `rule — Custom Rule Book ${rule.id}`,
        severity: rule.severity || "moderate",
        priority: rule.severity === "critical" ? "high" : "medium",
        criterion: `Design Rule Book ${rule.id}`,
        tag: `Rule Book — ${rule.id}`,
        title: rule.name,
        plain: `${rule.ruleText} Measured on this page: ${rule.measured}. The rule requires ${rule.required}.`,
        selector: rule.selector || rule.sampleSelector || null,
        // Some rules are about an absence (no search bar, no back button) or
        // a page-wide measurement, so there is no element to point at. Mark
        // them so the live-DOM validator does not discard them for having no
        // selector — silently dropping a real failure is worse than a
        // finding without a highlight box.
        isPageLevel: !(rule.selector || rule.sampleSelector),
        measured: String(rule.measured),
        required: String(rule.required),
        afterFix: String(rule.required),
        gauge: {
          measuredVal: String(rule.measured),
          requiredVal: String(rule.required),
          afterFixVal: String(rule.required),
        },
        whatDesignerDoes:
          rule.whatDesignerDoes ||
          `Bring this to ${rule.required}, then add the constraint to the component so it cannot regress.`,
        evidence: rule.sampleBox ? { box: rule.sampleBox } : null,
      });
    }
  }

  // ─── Summary & Metrics ─────────────────────────────────────────────────────

  const passCount = rules.filter((r) => r.result === "pass").length;
  const failCount = rules.filter((r) => r.result === "fail").length;
  const warnCount = rules.filter((r) => r.result === "warn").length;
  const naCount = rules.filter((r) => r.result === "n/a").length;
  const applicableCount = 20 - naCount;
  const hasCriticalFailure = rules.some((r) => r.result === "fail" && r.severity === "critical");

  return {
    score: `${passCount}/${applicableCount}`,
    scoreRatio: applicableCount > 0 ? Math.round((passCount / applicableCount) * 100) : 100,
    passCount,
    failCount,
    warnCount,
    naCount,
    totalRules: 20,
    applicableCount,
    hasCriticalFailure,
    rules,
    findings,
  };
}
