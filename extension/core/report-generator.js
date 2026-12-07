/**
 * enigmaux — Report Generator (v2.0 Deterministic Pipeline)
 *
 * Produces structured deliverables matching the Enigma UX v2 specification:
 * 1. Self-contained HTML deliverable matching enigma-report-v2-reference.html
 * 2. Full JSON serialization (schema v2.0.0) for CI gates and KPI tracking
 * 3. Per-finding Markdown copy for Jira / ticket pasting
 *
 * Note: AI models, composite formulas spanning modules, and Nielsen heuristics
 * are permanently removed. Every output is deterministic and repeatable.
 */

function esc(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const WCAG_DESIGNER_URLS = {
  "1.1.1": "https://www.wcag.com/designers/1-1-1-non-text-content/",
  "1.3.1": "https://www.wcag.com/designers/1-3-1-info-and-relationships/",
  "1.4.3": "https://www.wcag.com/designers/1-4-3-color-contrast/",
  "2.4.1": "https://www.wcag.com/designers/2-4-1-bypass-blocks/",
  "2.4.3": "https://www.wcag.com/designers/2-4-3-focus-order/",
  "2.4.6": "https://www.wcag.com/designers/2-4-6-headings-and-labels/",
  "2.4.7": "https://www.wcag.com/designers/2-4-13-focus-appearance/",
  "3.1.1": "https://www.wcag.com/designers/3-1-1-language-of-page/",
  "3.3.2": "https://www.wcag.com/designers/3-3-2-labels-or-instructions/",
  "3.3.4": "https://www.wcag.com/designers/3-3-4-error-prevention-legal-financial-data/",
  "4.1.2": "https://www.wcag.com/designers/4-1-2-name-role-value/",
};

/**
 * Deep-link URL for official WCAG docs or wcag.com/designers
 */
export function getWcagUrl(criterion = "") {
  const match = criterion.match(/(\d+\.\d+\.\d+)/);
  if (!match) return "https://www.wcag.com/designers/";
  const num = match[1];
  return WCAG_DESIGNER_URLS[num] || `https://www.w3.org/WAI/WCAG22/quickref/#${num}`;
}

/**
 * Format a single finding as a Jira / Markdown ticket
 */
export function formatFindingMarkdown(finding, index = 1) {
  const sev = (finding.severity || "moderate").toUpperCase();
  const title = finding.title || finding.userSummary || finding.description || `Finding ${index}`;
  const selector = finding.selector || finding.element || "";
  const criterion = finding.criterion || "Accessibility";
  const whatDesignerDoes = finding.whatDesignerDoes || finding.designRecommendation || finding.recommendation || "";

  const lines = [
    `### [${sev}] ${title}`,
    "",
    `- **Criterion:** ${criterion}`,
  ];

  if (selector && selector !== "N/A" && selector !== "none") {
    lines.push(`- **Selector:** \`${selector}\``);
  }

  if (finding.isScopeGap) {
    const scopeVal = finding.gauge?.scopeVal || "1 of 4";
    const neededVal = finding.gauge?.neededVal || "4 of 4";
    lines.push(`- **Scope:** ${finding.gauge?.scopeText || "Pages in journey"} (${scopeVal})`);
    lines.push(`- **Needed:** ${finding.gauge?.neededText || "All journey pages"} (${neededVal})`);
  } else {
    const measured = finding.gauge?.measuredVal || finding.measured || "Issue detected";
    const required = finding.gauge?.requiredVal || finding.required || "Expected standard";
    const afterFix = finding.gauge?.afterFixVal || finding.afterFix || "Pass";
    lines.push(`- **Measured:** ${measured}`);
    lines.push(`- **Required:** ${required}`);
    lines.push(`- **After Fix:** ${afterFix}`);
  }

  if (whatDesignerDoes) {
    lines.push(`- **What the designer does:** ${whatDesignerDoes}`);
  }

  return lines.join("\n");
}

/**
 * Generate a self-contained HTML report from the audit result object.
 * Target layout and component anatomy strictly follows enigma-report-v2-reference.html.
 */
export function generateHTMLReport(data) {
  const title = data.title || data.url || "Enigma UX Review";
  const url = data.url || "";
  const dateStr = data.timestamp
    ? new Date(data.timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const viewport = data.viewport
    ? (typeof data.viewport === "string" ? data.viewport : `${data.viewport.width || 1440}×${data.viewport.height || 900}`)
    : "Desktop 1440×900";

  const aResults = data.accessibilityResults || data.accessibility || {};
  const tResults = data.tokenResults || data.tokenConformance || null;
  const rbResults = data.ruleBookResults || data.ruleBook || null;
  const aScore = aResults.score != null ? aResults.score : (data.accessibilityScore != null ? data.accessibilityScore : (data.scores?.accessibility ?? 0));
  const tScore = tResults?.score != null ? tResults.score : (data.tokenScore != null ? data.tokenScore : (data.scores?.tokenConformance ?? null));
  const rbPass = rbResults?.passCount ?? 0;
  const rbFail = rbResults?.failCount ?? 0;
  const rbNa = rbResults?.naCount ?? 0;
  const rbApplicable = rbResults?.applicableCount ?? (20 - rbNa);
  const rbHasCrit = Boolean(rbResults?.hasCriticalFailure || rbResults?.rules?.some(r => r.result === "fail" && r.severity === "critical"));

  const aChecks = aResults.checks || [];
  const passCount = aResults.passCount ?? aResults.counts?.pass ?? aChecks.filter(c => c.result === "pass").length;
  const warnCount = aResults.warnCount ?? aResults.counts?.warn ?? aChecks.filter(c => c.result === "warn").length;
  const failCount = aResults.failCount ?? aResults.counts?.fail ?? aChecks.filter(c => c.result === "fail").length;
  const naCount = aResults.naCount ?? aResults.counts?.na ?? aChecks.filter(c => c.result === "n/a").length;
  const totalChecks = aResults.totalChecks ?? aResults.counts?.total ?? aChecks.filter(c => c.result !== "n/a").length;
  const capped = Boolean(aResults.capped);

  // Score badge colors
  const aScoreColor = aScore < 50 ? "var(--crit)" : aScore < 75 ? "var(--serious)" : "var(--pass)";
  const tScoreColor = tScore == null ? "var(--ink-3)" : tScore < 50 ? "var(--crit)" : tScore < 75 ? "var(--mod)" : "var(--pass)";
  const rbScoreColor = rbHasCrit ? "var(--crit)" : rbFail > 0 ? "var(--serious)" : "var(--pass)";

  const activeModules = ["accessibility"];
  if (tResults) activeModules.push("tokens");
  if (rbResults) activeModules.push("rule book");
  const modulesText = activeModules.join(" · ");

  // Accessibility table rows (All 10 checks)
  const a11yRowsHtml = aChecks.map(c => {
    const res = (c.result || c.status || "pass").toUpperCase();
    const resColor = res === "PASS"
      ? "var(--pass)"
      : res === "FAIL"
        ? "var(--crit)"
        : res === "WARN" || res === "WARNING"
          ? "var(--serious)"
          : "var(--ink-3)";
    const critTag = c.criterion ? c.criterion.split(" ")[0] : "";
    return `      <tr><td>${esc(c.name || c.id)}</td><td class="wt">${esc(critTag)}</td><td class="num">${esc(c.measured || "—")}</td><td class="num">${esc(c.required || "—")}</td><td class="num" style="color:${resColor}">${esc(res)}</td></tr>`;
  }).join("\n");

  // Findings list (supports issues or findings from JSON export)
  const rawFindings = data.issues || data.findings || [];
  const findings = rawFindings.map((iss, idx) => ({
    ...iss,
    index: idx + 1,
    id: `f${idx + 1}`
  }));

  const findingsHtml = findings.map(f => {
    if (f.isScopeGap) {
      const g = f.gauge || {};
      const wcagUrl = getWcagUrl(f.criterion);
      return `  <!-- not assessed -->
  <article class="issue" id="${f.id}" style="border-color:var(--accent)">
    <div class="top">
      <span class="sev n">Not assessed</span>
      <a class="tag" href="${esc(wcagUrl)}" target="_blank" rel="noopener">${esc(f.criterion || "WCAG 3.3.4 Error Prevention — Legal, Financial, Data · AA")}</a>
      <span class="prov">${esc(f.provenance || "scope gap")}</span>
    </div>
    <div class="body">
      <div class="txt">
        <h3>${esc(f.title || "The criterion that matters most for lending was not checked")}</h3>
        <p class="plain">${esc(f.plain || f.description || "For a financial commitment, a person must be able to review what they entered, correct it, and confirm before it becomes binding.")}</p>
        <div class="gauge">
          <div class="row"><span class="lab">${esc(g.scopeLabel || "SCOPE")}</span><span>${esc(g.scopeText || "Pages in the journey audited")}</span><span class="val fail">${esc(g.scopeVal || "1 of 4")}</span></div>
          <div class="row r-fix"><span class="lab">${esc(g.neededLabel || "NEEDED")}</span><span>${esc(g.neededText || "Landing → Details → Application → Confirmation")}</span><span class="val fix">${esc(g.neededVal || "4 of 4")}</span></div>
        </div>
        ${f.whatDesignerDoes ? `<div class="todo"><b>WHAT THE DESIGNER DOES</b>${esc(f.whatDesignerDoes)}</div>` : ""}
      </div>
    </div>
  </article>`;
    }

    const isToken = Boolean(f.isTokenFinding || f.source === "sample-tokens");
    const isRuleBook = Boolean(f.isRuleBook || f.source === "rule-book" || (f.provenance && f.provenance.includes("Rule Book")));
    const sev = f.severity || "moderate";
    const sevClass = sev === "critical" ? "c" : sev === "serious" ? "s" : "m";
    const sevLabel = sev.charAt(0).toUpperCase() + sev.slice(1);
    const wcag = f.criterion || "Accessibility";
    const wcagUrl = getWcagUrl(wcag);
    const prov = f.provenance || (isToken ? "computed style vs token set" : isRuleBook ? "rule — Custom Rule Book" : "rule — axe-core");
    const tagHtml = isToken
      ? `<span class="tag">${esc(f.tag || f.criterion || "Token Conformance")}</span>`
      : isRuleBook
        ? `<span class="tag">${esc(f.tag || f.criterion || "Design Rule Book")}</span>`
        : `<a class="tag" href="${esc(wcagUrl)}" target="_blank" rel="noopener">${esc(wcag)}</a>`;
    const title = f.title || f.userSummary || f.description || `Finding ${f.index}`;
    const plain = f.plain || f.description || f.userSummary || "";
    const whatDesignerDoes = f.whatDesignerDoes || f.designRecommendation || "";
    const selector = f.selector || f.element || "";

    const g = f.gauge || {};
    const mVal = g.measuredVal || f.measured || "Issue detected";
    const rVal = g.requiredVal || f.required || "Expected standard";
    const fVal = g.afterFixVal || f.afterFix || "Pass";

    // Crop column (zero .sk placeholders — only rendered if cropUrl exists)
    const cropHtml = f.cropUrl
      ? `<div class="crop">
        <div class="img"><img src="${f.cropUrl}" alt="Evidence crop" style="width:100%;height:100%;object-fit:cover;"></div>
        <div class="cap">crop · ${esc(title.slice(0, 32))}</div>
      </div>`
      : "";

    // Gauge row
    let measuredDisplay = esc(f.measured || mVal);
    if (g.fg && g.bg) {
      measuredDisplay = `<i class="sw" style="background:${esc(g.fg)}"></i><code>${esc(g.fg)}</code> on <i class="sw" style="background:${esc(g.bg)}"></i><code>${esc(g.bg)}</code>`;
    } else if (g.fg) {
      measuredDisplay = `<i class="sw" style="background:${esc(g.fg)}"></i><code>${esc(g.fg)}</code> — nearest token ${g.bg ? `<i class="sw" style="background:${esc(g.bg)}"></i><code>${esc(g.bg)}</code>` : esc(mVal)}`;
    }

    let fixDisplay = esc(f.afterFix || fVal);
    if (g.fixFg && g.bg) {
      fixDisplay = `<i class="sw" style="background:${esc(g.fixFg)}"></i><code>${esc(g.fixFg)}</code> — computed LCH fix`;
    } else if (isToken && g.bg) {
      fixDisplay = `<i class="sw" style="background:${esc(g.bg)}"></i><code>${esc(f.afterFix || g.bg)}</code>`;
    }

    const gaugeHtml = `
        <div class="gauge">
          <div class="row r-fail"><span class="lab">MEASURED</span><span>${measuredDisplay}</span><span class="val fail">${esc(mVal)}</span></div>
          <div class="row"><span class="lab">REQUIRED</span><span>${esc(f.required || rVal)}</span><span class="val need">${esc(rVal)}</span></div>
          <div class="row r-fix"><span class="lab">AFTER FIX</span><span>${fixDisplay}</span><span class="val fix">${esc(fVal)}</span></div>
        </div>`;

    const whereHtml = f.whereCount
      ? `<code>${esc(f.whereCount)}</code>`
      : (selector && selector !== "N/A" ? `<code>${esc(selector)}</code>` : "");

    return `  <!-- F${f.index} · ${isToken ? "token" : "accessibility"} · ${sev} -->
  <article class="issue" id="${f.id}">
    <div class="top">
      <span class="sev ${sevClass}">${esc(sevLabel)}</span>
      ${tagHtml}
      <span class="prov">${esc(prov)}</span>
    </div>
    <div class="body">
      ${cropHtml}
      <div class="txt">
        <h3>${esc(title)}</h3>
        <p class="plain">${esc(plain)}</p>
        ${gaugeHtml}
        ${whatDesignerDoes ? `<div class="todo"><b>WHAT THE DESIGNER DOES</b>\n          ${esc(whatDesignerDoes)}</div>` : ""}
        <div class="where">
          ${whereHtml}
          ${selector && selector !== "N/A" ? `<button class="jump" data-sel="${esc(selector)}">Highlight on page</button>` : ""}
          <button class="copy" data-idx="${f.index}">Copy Markdown</button>
        </div>
        ${f.note ? `<p class="note">${esc(f.note)}</p>` : ""}
      </div>
    </div>
  </article>`;
  }).join("\n\n");

  // Filtered out / rejected
  const rejected = data.rejected || [];
  const rejectedHtml = rejected.length > 0 ? `<!-- ═══ FILTERED OUT ═══ -->
<section style="border-bottom:0">
  <div class="sec-head">
    <h2>Filtered out before you saw them</h2>
    <p>Dropped by the live-DOM validator. Showing these is what makes the surviving findings credible.</p>
  </div>
  <div class="rejected">
    <ul style="margin:0;padding-left:18px">
      ${rejected.map(r => `<li><strong>${esc(r.id || r.check || "Check")}:</strong> <code>${esc(r.selector || "selector")}</code> — ${esc(r.reason || "not found in DOM")}</li>`).join("\n      ")}
    </ul>
    <p class="note" style="margin-top:12px">${rejected.length} candidate findings filtered.</p>
  </div>
</section>` : "";

  // Page map pins (only positioned when real bounding box coordinates exist)
  const pinsHtml = findings.filter(f => {
    const box = f.evidence?.box || f.box;
    return box && typeof box.x === "number" && typeof box.y === "number" && box.w > 0 && box.h > 0;
  }).map(f => {
    const sevClass = f.severity === "critical" ? "c" : f.severity === "serious" ? "s" : "m";
    const box = f.evidence?.box || f.box;
    return `<a class="pin ${sevClass}" style="top:${box.y}px;left:${box.x}px" href="#${f.id}">${f.index}</a>`;
  }).join("\n      ");

  // Markdown copy payload
  const findingMarkdownList = findings.map((f, i) => formatFindingMarkdown(f, i + 1));

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} — design &amp; accessibility QA</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{
  --paper:#fbfaf8; --card:#ffffff; --ink:#15171c; --ink-2:#4a5160; --ink-3:#848c9c;
  --line:#e4e2dd; --line-2:#efedE8;
  --crit:#d4332c; --serious:#e2711d; --mod:#c9a227; --minor:#7a8396; --pass:#1e8a5f;
  --accent:#1b4dd8; --accent-soft:#eef2fe;
  --sans:"Instrument Sans",system-ui,sans-serif; --mono:"JetBrains Mono",ui-monospace,monospace;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --paper:#111317; --card:#181b21; --ink:#eef1f6; --ink-2:#b2bac8; --ink-3:#7d8699;
    --line:#2a2f38; --line-2:#222730; --accent:#6f95ff; --accent-soft:#1b2234;
  }
}
:root[data-theme="dark"]{
  --paper:#111317; --card:#181b21; --ink:#eef1f6; --ink-2:#b2bac8; --ink-3:#7d8699;
  --line:#2a2f38; --line-2:#222730; --accent:#6f95ff; --accent-soft:#1b2234;
}
*,*::before,*::after{box-sizing:border-box}
body{
  margin:0; background:var(--paper); color:var(--ink); font-family:var(--sans);
  font-size:15px; line-height:1.55; -webkit-font-smoothing:antialiased;
  padding:0 max(16px,env(safe-area-inset-left)) calc(40px + env(safe-area-inset-bottom));
}
.wrap{max-width:1140px;margin:0 auto}
h1,h2,h3,h4{margin:0;font-weight:600;letter-spacing:-.015em}
h1{font-size:clamp(24px,3vw,32px);letter-spacing:-.03em}
h2{font-size:clamp(18px,2vw,22px)}
h3{font-size:15.5px}
p{margin:0}
a{color:var(--accent)}

header{padding:34px 0 22px;border-bottom:1px solid var(--line)}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-family:var(--mono);font-size:11.5px;color:var(--ink-3)}
.banner{margin-top:18px;padding:11px 14px;border-radius:8px;border:1px solid #e8c9a0;background:#fdf5ea;color:#7a4a12;font-size:13px}
.banner.blue{border-color:#bcccf5;background:var(--accent-soft);color:#17386f}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]) .banner{background:#2a2114;border-color:#50401f;color:#e8c08a}
  :root:not([data-theme="light"]) .banner.blue{background:#1b2234;border-color:#2c3c63;color:#a9c3ff}
}
.note{font-family:var(--mono);font-size:10.5px;color:var(--ink-3);margin-top:10px;line-height:1.6}

section{padding:30px 0;border-bottom:1px solid var(--line)}
.sec-head{margin-bottom:18px}
.sec-head p{color:var(--ink-2);font-size:13.5px;max-width:66ch;margin-top:6px}

/* ── module scores: one per module, no composite ── */
.scores{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.sc{border:1px solid var(--line);border-width:2px;border-radius:12px;background:var(--card);padding:18px 20px}
.sc .k{font-family:var(--mono);font-size:10.5px;color:var(--ink-3);letter-spacing:.04em}
.sc .v{font-size:46px;font-weight:700;letter-spacing:-.04em;line-height:1.05;margin-top:8px}
.sc .v small{font-size:.32em;color:var(--ink-3);font-weight:500}
.sc .d{margin-top:8px;font-size:12.6px;color:var(--ink-2)}
.sc .src{margin-top:10px;font-family:var(--mono);font-size:10px;color:var(--ink-3)}

table{width:100%;border-collapse:collapse}
th{text-align:left;font-family:var(--mono);font-weight:400;font-size:10.5px;color:var(--ink-3);padding:0 10px 8px 0;border-bottom:1px solid var(--line)}
td{padding:9px 10px 9px 0;border-bottom:1px solid var(--line-2);font-size:13.3px;vertical-align:middle}
tr:last-child td{border-bottom:0}
td.num,th.num{text-align:right;font-family:var(--mono);font-size:12.5px;padding-right:0}
.wt{font-family:var(--mono);font-size:11px;color:var(--ink-3)}
.track{height:5px;background:var(--line-2);border-radius:3px;overflow:hidden;min-width:70px}
.track i{display:block;height:100%;border-radius:3px}

/* ── evidence crop ── */
.crop{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--line-2);position:relative;flex:0 0 190px}
.crop .img{height:104px;position:relative;background:var(--card);padding:12px;display:flex;align-items:center;justify-content:center}
.crop .cap{font-family:var(--mono);font-size:9.5px;color:var(--ink-3);padding:5px 8px;border-top:1px solid var(--line);background:var(--card)}
.ring{position:absolute;border:2px solid var(--crit);border-radius:4px;box-shadow:0 0 0 3px rgba(212,51,44,.18)}
.ring.s{border-color:var(--serious);box-shadow:0 0 0 3px rgba(226,113,29,.18)}
.ring.m{border-color:var(--mod);box-shadow:0 0 0 3px rgba(201,162,39,.2)}

/* ── page map ── */
.shot{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card);margin-bottom:20px}
.shot .chrome{display:flex;align-items:center;gap:7px;padding:9px 12px;border-bottom:1px solid var(--line);background:var(--line-2)}
.shot .tl{width:9px;height:9px;border-radius:50%;background:#c6c3bc}
.shot .url{flex:1;margin-left:6px;font-family:var(--mono);font-size:10px;color:var(--ink-3);background:var(--card);padding:4px 9px;border-radius:5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.canvas{position:relative;padding:18px;min-height:230px;background:var(--card)}
.pin{position:absolute;width:24px;height:24px;border-radius:50%;border:2px solid var(--card);display:grid;place-items:center;font-family:var(--mono);font-size:11px;font-weight:500;color:#fff;cursor:pointer;transition:transform .15s;text-decoration:none}
.pin:hover,.pin:focus-visible{transform:scale(1.2)}
.pin.c{background:var(--crit)} .pin.s{background:var(--serious)} .pin.m{background:var(--mod);color:#2d2609}

/* ── finding card ── */
.issue{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:16px 18px;margin-bottom:12px;scroll-margin-top:20px}
.issue:target{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.issue .top{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:9px}
.sev{font-family:var(--mono);font-size:10px;padding:3px 8px;border-radius:5px;color:#fff;letter-spacing:.02em}
.sev.c{background:var(--crit)} .sev.s{background:var(--serious)} .sev.m{background:var(--mod);color:#2d2609}
.sev.n{background:var(--accent)}
.tag{font-family:var(--mono);font-size:10px;padding:3px 8px;border-radius:5px;background:var(--accent-soft);color:var(--accent);text-decoration:none}
.prov{font-family:var(--mono);font-size:10px;color:var(--ink-3);margin-left:auto}
.body{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.body .txt{flex:1 1 300px;min-width:0}
.plain{color:var(--ink-2);font-size:13.6px;margin-top:6px}

/* ── measured / required / after-fix ── */
.gauge{margin-top:12px;border:1px solid var(--line);border-radius:9px;overflow:hidden}
.gauge .row{display:grid;grid-template-columns:92px 1fr auto;gap:12px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line-2);font-size:12.8px}
.gauge .row:last-child{border-bottom:0}
.gauge .lab{font-family:var(--mono);font-size:10.5px;color:var(--ink-3)}
.gauge .val{font-family:var(--mono);font-size:13px;font-weight:500}
.gauge .fail{color:var(--crit)} .gauge .need{color:var(--ink-2)} .gauge .fix{color:var(--pass)}
.gauge .r-fail{background:#fdf1f0} .gauge .r-fix{background:#eef8f3}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]) .gauge .r-fail{background:#2a1716}
  :root:not([data-theme="light"]) .gauge .r-fix{background:#14261f}
}
.sw{display:inline-block;width:13px;height:13px;border-radius:3px;border:1px solid rgba(0,0,0,.18);vertical-align:-2px;margin-right:6px}

.todo{margin-top:12px;padding:11px 13px;border-radius:8px;background:var(--accent-soft);font-size:13.4px}
.todo b{display:block;font-size:10.5px;font-family:var(--mono);font-weight:400;color:var(--accent);margin-bottom:4px;letter-spacing:.04em}
.where{display:flex;align-items:center;gap:8px;margin-top:11px;flex-wrap:wrap}
code{font-family:var(--mono);font-size:11.5px;background:var(--line-2);padding:3px 7px;border-radius:5px;color:var(--ink-2)}
.jump,.copy{font-family:var(--sans);font-size:12px;border:1px solid var(--line);background:var(--card);color:var(--accent);padding:5px 11px;border-radius:999px;cursor:pointer}
.jump:hover,.copy:hover{background:var(--accent-soft)}
button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* ── inventory ── */
.inv{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.inv .b{border:1px solid var(--line);border-radius:10px;background:var(--card);padding:14px 16px}
.inv .b .n{font-family:var(--mono);font-size:26px;font-weight:500;letter-spacing:-.02em}
.inv .b .l{font-size:12.4px;color:var(--ink-2);margin-top:5px}
.inv .b .x{font-family:var(--mono);font-size:10px;color:var(--ink-3);margin-top:7px}
.swatches{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}
.swatches i{width:17px;height:17px;border-radius:4px;border:1px solid rgba(0,0,0,.15);display:block}

.rejected{border:1px dashed var(--line);border-radius:12px;padding:16px 18px}
.rejected li{font-size:13px;color:var(--ink-2);margin-bottom:7px}

footer{padding:26px 0;color:var(--ink-3);font-size:12px}

@media (max-width:860px){ .scores{grid-template-columns:1fr} .crop{flex:1 1 100%} }
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important}}
@media print{
  body{background:#fff;color:#000}
  .jump,.copy{display:none}
  .issue,.sc,.shot,.inv .b{break-inside:avoid}
}
</style>
</head>
<body>
<div class="wrap">

<header>
  <h1>${esc(title)} — design &amp; accessibility QA</h1>
  <div class="meta">
    <span>${esc(url || "Page audit")}</span><span>${esc(dateStr)}</span>
    <span>${esc(viewport)}</span>
    <span>Modules: ${esc(modulesText)}</span>
  </div>
  <div class="banner blue">
    Measured against <strong>WCAG 2.2 AA</strong>, the bundled <strong>Sample Design System</strong>, and the <strong>Custom Rule Book</strong>.
    No AI model is used in this audit — every result below is rule-based and reproduces identically on re-run.
  </div>
</header>

<!-- ═══ MODULE SCORES — one per module, no composite ═══ -->
<section>
  <div class="sec-head">
    <h2>Scores</h2>
    <p>Each module measures a different thing against a different standard. They are not averaged — a single composite would hide which standard is being failed.</p>
  </div>

  <div class="scores">
    <div class="sc" style="border-color:${aScoreColor}">
      <div class="k">ACCESSIBILITY — WCAG 2.2 AA</div>
      <div class="v" style="color:${aScoreColor}">${aScore}<small>/100</small></div>
      <div class="d">${totalChecks} rule checks. ${passCount} pass, ${warnCount} warn, ${failCount} fail, ${naCount} n/a.${capped ? " Capped at 49 by a critical failure." : ""}</div>
      <div class="src">axe-core rules · deterministic</div>
    </div>
    ${tResults ? `
    <div class="sc" style="border-color:${tScoreColor}">
      <div class="k">TOKEN CONFORMANCE</div>
      <div class="v" style="color:${tScoreColor}">${tScore}<small>%</small></div>
      <div class="d">Values matching the Sample Design System token set.</div>
      <div class="src">computed styles vs token file · deterministic</div>
    </div>` : ""}
    ${rbResults ? `
    <div class="sc" style="border-color:${rbScoreColor}">
      <div class="k">CUSTOM RULE BOOK</div>
      <div class="v" style="color:${rbScoreColor}">${rbPass}<small>/${rbApplicable}</small></div>
      <div class="d">${rbApplicable} applicable rules of 20. ${rbPass} pass, ${rbFail} fail, ${rbNa} n/a on this page type.</div>
      <div class="src">Custom Rule Book · deterministic</div>
    </div>` : ""}
  </div>
</section>

<!-- ═══ PAGE MAP ═══ -->
<section>
  <div class="sec-head">
    <h2>Where the problems are</h2>
    <p>Markers sit over the captured page at each element's bounding box. A finding without geometry gets no marker.</p>
  </div>
  <div class="shot">
    <div class="chrome"><i class="tl"></i><i class="tl"></i><i class="tl"></i><div class="url">${esc(url || "Page capture")}</div></div>
    <div class="canvas">
      ${data.screenshot ? `<img src="${data.screenshot}" alt="Full page capture" style="width:100%;height:auto;display:block;">` : `<div style="padding:48px 24px;text-align:center;color:var(--ink-3);font-size:13px">No full-page screenshot captured for this audit.</div>`}
      ${pinsHtml}
    </div>
  </div>
</section>

<!-- ═══ FINDINGS ═══ -->
<section>
  <div class="sec-head">
    <h2>Findings (${findings.length})</h2>
    <p>Sorted critical → serious → moderate. Every finding carries its source, its measured value, and what to change.</p>
  </div>

${findingsHtml}
</section>

<!-- ═══ ACCESSIBILITY DETAIL ═══ -->
<section>
  <div class="sec-head"><h2>Accessibility — all 10 checks</h2></div>
  <table>
    <thead><tr><th>Check</th><th>Criterion</th><th class="num">Measured</th><th class="num">Required</th><th class="num">Result</th></tr></thead>
    <tbody>
${a11yRowsHtml}
    </tbody>
  </table>
</section>

${tResults ? `
<!-- ═══ TOKEN CONFORMANCE ═══ -->
<section>
  <div class="sec-head">
    <h2>Token conformance</h2>
    <p>What the page renders, against the Sample Design System token set. Matched on resolved value, not token name.</p>
  </div>

  <div class="inv">
    <div class="b">
      <div class="n">${tResults.inventory.colors.total}</div>
      <div class="l">distinct colours in use</div>
      <div class="x">${tResults.inventory.colors.onToken} on-token · ${tResults.inventory.colors.offToken} off-token</div>
      <div class="swatches">
        ${(tResults.inventory.colors.topSwatches || []).map(hex => `<i style="background:${esc(hex)}"></i>`).join("")}
      </div>
    </div>
    <div class="b">
      <div class="n">${tResults.inventory.fontSizes.total}</div>
      <div class="l">font sizes in use</div>
      <div class="x">${tResults.inventory.fontSizes.onToken} on-scale · ${tResults.inventory.fontSizes.offToken} off-scale${(tResults.inventory.fontSizes.offScale || []).length ? ` (${tResults.inventory.fontSizes.offScale.join(", ")})` : ""}</div>
    </div>
    <div class="b">
      <div class="n">${tResults.inventory.spacing.total}</div>
      <div class="l">spacing values in use</div>
      <div class="x">${tResults.inventory.spacing.onToken} on-token · ${tResults.inventory.spacing.offToken} off-token${(tResults.inventory.spacing.offScale || []).length ? ` (${tResults.inventory.spacing.offScale.join(", ")})` : ""}</div>
    </div>
    <div class="b">
      <div class="n">${tResults.inventory.radii.total}</div>
      <div class="l">border radii in use</div>
      <div class="x">${tResults.inventory.radii.onToken} on-token · ${tResults.inventory.radii.offToken} off-token${(tResults.inventory.radii.offScale || []).length ? ` (${tResults.inventory.radii.offScale.join(", ")})` : ""}</div>
    </div>
  </div>

  <table style="margin-top:20px">
    <thead><tr><th>Property</th><th class="num">On-token</th><th class="num">Off-token</th><th style="width:22%">Conformance</th><th class="num">%</th></tr></thead>
    <tbody>
      ${(tResults.diff || []).map(row => `
      <tr>
        <td>${esc(row.property)}</td>
        <td class="num">${row.onToken}</td>
        <td class="num">${row.offToken}</td>
        <td><div class="track"><i style="width:${row.percent}%;background:${row.percent >= 75 ? 'var(--pass)' : row.percent >= 50 ? 'var(--mod)' : 'var(--crit)'}"></i></div></td>
        <td class="num">${row.percent}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <p class="note">
    Checked against the bundled Sample Design System token set (Inter typography, 4px spacing scale, neutral palette). Replace <code>extension/sample-tokens.json</code> with your own token library to audit against your design system.<br>
    Line-height conformance is excluded from the conformance score to avoid false positives across mixed typographic contexts.
  </p>
</section>` : ""}

${rbResults ? `
<!-- ═══ RULE BOOK ═══ -->
<section>
  <div class="sec-head">
    <h2>Custom Rule Book — 20 rules</h2>
    <p>Deterministic design and interaction standards. Rules that depend on an element absent from this page are marked n/a, not failed.</p>
  </div>
  <table>
    <thead><tr><th class="wt">#</th><th>Rule</th><th class="num">Measured</th><th class="num">Required</th><th class="num">Result</th></tr></thead>
    <tbody>
      ${(rbResults.rules || []).map(r => {
        const res = (r.result || "pass").toUpperCase();
        const resColor = res === "PASS"
          ? "var(--pass)"
          : res === "FAIL"
            ? (r.severity === "critical" ? "var(--crit)" : "var(--serious)")
            : res === "WARN"
              ? "var(--mod)"
              : "var(--ink-3)";
        return `      <tr><td class="wt">${esc(r.num || r.id)}</td><td>${esc(r.name)}</td><td class="num">${esc(r.measured || "—")}</td><td class="num">${esc(r.required || "—")}</td><td class="num" style="color:${resColor}">${esc(res)}</td></tr>`;
      }).join("\n")}
    </tbody>
  </table>
  <p class="note">Measured against Custom Rule Book standards. Rules that depend on an element absent from this page are marked n/a, not failed.</p>
</section>` : ""}

${rejectedHtml}

<footer>Enigma UX v2 — ${esc(dateStr)}. No AI model in the audit path. Self-contained: opens offline.</footer>

</div>
<script>
(function(){
  document.querySelectorAll('.jump').forEach(function(b){
    b.addEventListener('click',function(){
      var sel=b.getAttribute('data-sel'),old=b.textContent;
      b.textContent='Sent to page'; setTimeout(function(){b.textContent=old;},1400);
      try {
        if (window.chrome && chrome.tabs) {
          chrome.tabs.query({active:true,currentWindow:true}, function(tabs){
            if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, {type:'HIGHLIGHT_ELEMENT', payload:{selector:sel}});
          });
        }
      } catch(e){}
      if(window.console) console.log('enigma:highlight',sel);
    });
  });

  var mdData = ${JSON.stringify(findingMarkdownList)};
  document.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click',function(){
      var idx = parseInt(b.getAttribute('data-idx'), 10) - 1;
      var text = mdData[idx] || '';
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function(){
          var old=b.textContent; b.textContent='Copied ✓';
          setTimeout(function(){b.textContent=old;},1400);
        });
      }
    });
  });
})();
</script>
</body>
</html>`;
}

/**
 * Generate full versioned JSON export (schema v2.0.0)
 */
export function generateJSON(data) {
  const aResults = data.accessibilityResults || data.accessibility || {};
  const tResults = data.tokenResults || data.tokenConformance || null;
  const rbResults = data.ruleBookResults || data.ruleBook || null;
  const overallScore = data.overallScore != null ? data.overallScore : (aResults.score != null ? aResults.score : (data.accessibilityScore ?? 0));
  const aScore = aResults.score != null ? aResults.score : (data.accessibilityScore != null ? data.accessibilityScore : overallScore);
  const aChecks = aResults.checks || [];

  const modules = ["accessibility"];
  if (tResults) modules.push("tokens");
  if (rbResults) modules.push("rule book");

  return {
    schemaVersion: "2.0.0",
    version: "2.0.0",
    url: data.url || "",
    title: data.title || "",
    timestamp: data.timestamp || Date.now(),
    viewport: typeof data.viewport === "string" ? data.viewport : "Desktop 1440×900",
    modules,
    overallScore: overallScore,
    scores: {
      accessibility: aScore,
      tokenConformance: tResults?.score ?? null,
      ruleBook: rbResults?.score ?? null
    },
    accessibility: {
      score: aScore,
      capped: Boolean(aResults.capped),
      cappedBy: aResults.cappedBy || [],
      counts: {
        pass: aResults.passCount ?? aResults.counts?.pass ?? aChecks.filter(c => c.result === "pass").length,
        warn: aResults.warnCount ?? aResults.counts?.warn ?? aChecks.filter(c => c.result === "warn").length,
        fail: aResults.failCount ?? aResults.counts?.fail ?? aChecks.filter(c => c.result === "fail").length,
        na: aResults.naCount ?? aResults.counts?.na ?? aChecks.filter(c => c.result === "n/a").length,
        total: aResults.totalChecks ?? aResults.counts?.total ?? aChecks.filter(c => c.result !== "n/a").length
      },
      checks: aChecks
    },
    tokenConformance: tResults ? {
      score: tResults.score,
      inventory: tResults.inventory,
      diff: tResults.diff,
      findingsCount: tResults.findings?.length || tResults.findingsCount || 0,
      caveats: tResults.caveats
    } : null,
    ruleBook: rbResults ? {
      score: rbResults.score,
      scoreRatio: rbResults.scoreRatio,
      passCount: rbResults.passCount,
      failCount: rbResults.failCount,
      warnCount: rbResults.warnCount,
      naCount: rbResults.naCount,
      applicableCount: rbResults.applicableCount,
      totalRules: 20,
      rules: rbResults.rules,
      findingsCount: rbResults.findings?.length || rbResults.findingsCount || 0
    } : null,
    findings: data.issues || data.findings || [],
    rejected: data.rejected || [],
    screenshot: data.screenshot || null
  };
}

/**
 * Generate markdown report summary
 */
export function generateMarkdownReport(data) {
  const lines = [];
  lines.push(`# Enigma UX Review — ${data.title || data.url || "Page Audit"}`);
  lines.push(`URL: ${data.url || ""}`);
  lines.push(`Date: ${new Date(data.timestamp || Date.now()).toLocaleDateString("en-GB")}`);
  const aScore = data.overallScore != null ? data.overallScore : (data.accessibilityResults?.score ?? data.accessibilityScore ?? 0);
  lines.push(`Overall UX Score: ${aScore}/100`);
  if (data.tokenResults || data.tokenConformance) {
    const t = data.tokenResults || data.tokenConformance;
    lines.push(`Token Conformance: ${t.score}%`);
  }
  if (data.ruleBookResults || data.ruleBook) {
    const rb = data.ruleBookResults || data.ruleBook;
    lines.push(`Design Rule Book: ${rb.score} rules pass`);
  }
  lines.push("");
  const issues = data.issues || data.findings || [];
  lines.push(`## Findings (${issues.length})`);
  lines.push("");
  issues.forEach((iss, i) => {
    lines.push(formatFindingMarkdown(iss, i + 1));
    lines.push("");
  });
  return lines.join("\n");
}

/**
 * Generate complete report object from audit results
 */
export function generateReport(data) {
  const aResults = data.accessibilityResults || data.accessibility || {};
  const tResults = data.tokenResults || data.tokenConformance || null;
  const rbResults = data.ruleBookResults || data.ruleBook || null;
  const overallScore = data.overallScore != null ? data.overallScore : (aResults.score != null ? aResults.score : (data.accessibilityScore ?? 0));
  const aScore = aResults.score != null ? aResults.score : (data.accessibilityScore != null ? data.accessibilityScore : overallScore);

  const modules = ["accessibility"];
  if (tResults) modules.push("tokens");
  if (rbResults) modules.push("rule book");

  const reportData = {
    version: "2.0.0",
    url: data.url || "",
    title: data.title || "",
    timestamp: data.timestamp || Date.now(),
    viewport: data.viewport || "Desktop 1440×900",
    modules,
    accessibilityScore: aScore,
    tokenScore: tResults?.score ?? null,
    ruleBookScore: rbResults?.score ?? null,
    overallScore: overallScore,
    accessibilityResults: aResults,
    tokenResults: tResults,
    ruleBookResults: rbResults,
    issues: data.issues || data.findings || [],
    rejected: data.rejected || [],
    screenshot: data.screenshot || null
  };

  reportData.markdown = generateMarkdownReport(reportData);
  reportData.json = generateJSON(reportData);
  reportData.html = generateHTMLReport(reportData);

  // Size budget check (§6.5: Cap report under 8MB, warn above, log size)
  const htmlSize = typeof Buffer !== "undefined"
    ? Buffer.byteLength(reportData.html, "utf-8")
    : (new TextEncoder().encode(reportData.html)).length;
  reportData.htmlSizeBytes = htmlSize;
  if (htmlSize > 8 * 1024 * 1024) {
    console.warn(`[enigmaux] Report size (${(htmlSize / (1024 * 1024)).toFixed(2)} MB) exceeds 8MB budget!`);
  }

  return reportData;
}
