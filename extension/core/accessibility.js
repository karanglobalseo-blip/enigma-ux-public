/**
 * enigmaux — Accessibility Checks (Rule-Based, No AI)
 *
 * Deterministic accessibility checks with designer-facing questions,
 * measured-vs-required values, and critical-failure caps.
 */

import { SAMPLE_TOKENS } from "./sample-tokens.js";

/**
 * Accessibility score from deterministic rule results — no model input.
 *
 * Inlined from the old score.js, which also carried the Nielsen heuristic
 * scoring and imported rubrics.js. Keeping that import alive meant the whole
 * heuristic chain loaded on every audit and could not be deleted. This
 * function never used any of it.
 */
function scoreAccessibility(checks) {
  const scored = checks.filter((c) => c.result !== "n/a");
  if (!scored.length) return { score: null, counts: {} };

  const value = { pass: 1, warn: 0.5, fail: 0 };
  const total = scored.reduce((a, c) => a + (value[c.result] ?? 0), 0);

  const counts = scored.reduce((acc, c) => {
    acc[c.result] = (acc[c.result] || 0) + 1;
    return acc;
  }, {});

  // Any critical failure caps the score — a page that traps keyboard users
  // should not read as "75/100 amber".
  let score = Math.round((total / scored.length) * 100);
  const criticalFail = scored.some(
    (c) => c.result === "fail" && c.severity === "critical",
  );
  const capped = criticalFail && score > 49;
  if (capped) score = 49;

  return {
    score,
    counts,
    capped,
    cappedBy: capped
      ? scored
          .filter((c) => c.result === "fail" && c.severity === "critical")
          .map((c) => c.id)
      : [],
  };
}

/** Relative luminance according to WCAG 2.1 */
export function getLuminance(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  const toL = (c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toL(r) + 0.7152 * toL(g) + 0.0722 * toL(b);
}

/** Contrast ratio between two hex colors */
export function getContrastRatio(fgHex, bgHex) {
  try {
    const l1 = getLuminance(fgHex);
    const l2 = getLuminance(bgHex);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  } catch {
    return 1;
  }
}

/** Parse any CSS hex or rgb string to standard 6-character hex */
export function normalizeHex(colorStr) {
  if (!colorStr) return "#000000";
  const s = String(colorStr).trim().toLowerCase();
  if (s.startsWith("#")) {
    const raw = s.replace("#", "");
    if (raw.length === 3) {
      return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`;
    }
    if (raw.length === 6) {
      return `#${raw}`;
    }
    return `#${raw.slice(0, 6).padEnd(6, "0")}`;
  }
  const rgbMatch = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const r = Math.min(255, parseInt(rgbMatch[1], 10));
    const g = Math.min(255, parseInt(rgbMatch[2], 10));
    const b = Math.min(255, parseInt(rgbMatch[3], 10));
    return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  }
  if (s === "white") return "#ffffff";
  if (s === "black") return "#000000";
  return "#000000";
}

/** sRGB to CIELCH conversion */
function rgbToLch(r, g, b) {
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  const X = lr * 0.4124564 + lg * 0.3575761 + lb * 0.1804375;
  const Y = lr * 0.2126729 + lg * 0.7151522 + lb * 0.0721750;
  const Z = lr * 0.0193339 + lg * 0.1191920 + lb * 0.9503041;

  const Xn = 0.95047;
  const Yn = 1.00000;
  const Zn = 1.08883;

  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X / Xn);
  const fy = f(Y / Yn);
  const fz = f(Z / Zn);

  const L = 116 * fy - 16;
  const a = 500 * (fx - fy);
  const bVal = 200 * (fy - fz);

  const C = Math.sqrt(a * a + bVal * bVal);
  let H = Math.atan2(bVal, a) * (180 / Math.PI);
  if (H < 0) H += 360;

  return { L, C, H };
}

/** CIELCH to sRGB conversion */
function lchToRgb(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const bVal = C * Math.sin(hRad);

  const fy = (L + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - bVal / 200;

  const fInv = (t) => {
    const t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  };

  const Xn = 0.95047;
  const Yn = 1.00000;
  const Zn = 1.08883;

  const X = Xn * fInv(fx);
  const Y = Yn * fInv(fy);
  const Z = Zn * fInv(fz);

  const lr = X * 3.2404542 - Y * 1.5371385 - Z * 0.4985314;
  const lg = -X * 0.9692660 + Y * 1.8760108 + Z * 0.0415560;
  const lb = X * 0.0556434 - Y * 0.2040259 + Z * 1.0572252;

  const toGamma = (v) => {
    const clamped = Math.max(0, Math.min(1, v));
    return clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  };

  const r = Math.round(toGamma(lr) * 255);
  const g = Math.round(toGamma(lg) * 255);
  const b = Math.round(toGamma(lb) * 255);

  return { r, g, b };
}

/**
 * Adjust foreground color darker in LCH until target contrast ratio is met.
 * Per Enigma UX v2 spec: walks the foreground darker in LCH until the ratio passes.
 */
export function findAccessibleContrastColor(fgHex, bgHex, targetRatio = 4.5) {
  try {
    const cleanFg = normalizeHex(fgHex);
    const cleanBg = normalizeHex(bgHex);
    const r = parseInt(cleanFg.substring(1, 3), 16);
    const g = parseInt(cleanFg.substring(3, 5), 16);
    const b = parseInt(cleanFg.substring(5, 7), 16);

    const bgLum = getLuminance(cleanBg);
    const shouldDarken = bgLum > 0.179;

    const lch = rgbToLch(r, g, b);
    let curL = lch.L;

    // Walk L in steps of 0.5 in LCH
    for (let step = 0; step < 200; step++) {
      if (shouldDarken) {
        curL = Math.max(0, curL - 0.5);
      } else {
        curL = Math.min(100, curL + 0.5);
      }

      const rgb = lchToRgb(curL, lch.C, lch.H);
      const hex = `#${rgb.r.toString(16).padStart(2, "0")}${rgb.g.toString(16).padStart(2, "0")}${rgb.b.toString(16).padStart(2, "0")}`;
      const ratio = getContrastRatio(hex, cleanBg);

      if (ratio >= targetRatio) {
        return { hex, ratio: Number(ratio.toFixed(2)) };
      }

      if (curL <= 0 || curL >= 100) break;
    }

    const fallbackHex = shouldDarken ? "#000000" : "#ffffff";
    return {
      hex: fallbackHex,
      ratio: Number(getContrastRatio(fallbackHex, cleanBg).toFixed(2)),
    };
  } catch {
    return { hex: "#000000", ratio: targetRatio };
  }
}

/**
 * Run all accessibility checks on extracted page data and axe results.
 */
export function runAccessibilityChecks(pageData, axeResults = null) {
  const data = pageData || {};
  const axe = axeResults || data.axeResults || null;
  const checks = [];

  // 1. Colour Contrast (1.4.3 AA)
  checks.push(checkColorContrast(data, axe));

  // 2. Focus Visible (2.4.7 AA)
  checks.push(checkFocusIndicators(data));

  // 3. Skip Navigation / Bypass Blocks (2.4.1 A)
  checks.push(checkSkipNavigation(data));

  // 4. Non-text Content (1.1.1 A)
  checks.push(checkAltText(data));

  // 5. Headings and Labels (2.4.6 AA)
  checks.push(checkHeadingHierarchy(data));

  // 6. Interactive Element Labels / Button Name (4.1.2 A)
  checks.push(checkInteractiveLabels(data));

  // 7. ARIA Landmarks (1.3.1 A)
  checks.push(checkLandmarks(data));

  // 8. Tab Order / Focus Order (2.4.3 A)
  checks.push(checkTabOrder(data));

  // 9. Language Attribute (3.1.1 A)
  checks.push(checkLanguageAttribute(data));

  // 10. Form Field Labels (3.3.2 A)
  checks.push(checkFormLabels(data));

  // Calculate score using deterministic scoring with critical-failure cap
  const scoredChecks = checks.map((c) => ({
    id: c.id,
    result: c.result,
    severity: c.severity,
  }));
  const scored = scoreAccessibility(scoredChecks);

  const passCount = checks.filter((c) => c.result === "pass").length;
  const warnCount = checks.filter((c) => c.result === "warn").length;
  const failCount = checks.filter((c) => c.result === "fail").length;
  const totalChecks = checks.filter((c) => c.result !== "n/a").length;
  const wcagPasses = Array.isArray(axe?.passes)
    ? axe.passes.length
    : typeof axe?.passes === "number"
    ? axe.passes
    : passCount;

  return {
    score: scored.score ?? 0,
    passCount,
    warnCount,
    failCount,
    totalChecks,
    wcagPasses,
    capped: scored.capped || false,
    cappedBy: scored.cappedBy || [],
    checks,
  };
}

// ─── Individual Checks ───────────────────────────────────────────────────────

function checkColorContrast(pageData, axeResults) {
  const sweep = pageData.accessibility?.contrast || null;

  // axe-core corroborates, it does not replace the sweep. The previous
  // version returned on the first axe node, which reported a single element
  // as a WARN while 72 elements were failing.
  const axeContrast = (axeResults?.violations || []).find(
    (v) => v.id === "color-contrast",
  );
  const axeNodeCount = axeContrast?.nodes?.length || 0;

  if (!sweep || !sweep.checked) {
    return {
      id: "color-contrast",
      criterion: "1.4.3 Colour Contrast \u00b7 AA",
      question: "Is the text dark enough against its background?",
      name: "Colour Contrast (WCAG AA)",
      status: "warning",
      result: "warn",
      severity: "serious",
      measured: "not measured",
      required: "\u2265 4.50:1 normal \u00b7 \u2265 3.00:1 large",
      afterFix: "Pass",
      message: "Contrast sweep did not run",
      details: { checked: 0, axeNodeCount },
    };
  }

  const { checked, passed, failed, passRate, failingPairs = [] } = sweep;
  const pass = failed === 0;
  // Any contrast failure is serious. There is no pass rate at which
  // unreadable text becomes acceptable, so there is no "warn" band here.
  const worst = failingPairs[0];

  // Cross-reference the design system: when a failing colour IS a token, the
  // defect belongs to the library, not to this page. A designer told "this
  // text fails" fixes one element; told "your action colour fails" they take
  // it to the design system.
  const tokenAttributed = failingPairs
    .map((p) => {
      const hit = findTokenForColor(p.foreground);
      return hit ? { ...p, token: hit.name, tokenValue: hit.value } : null;
    })
    .filter(Boolean);

  const fixHint = worst
    ? findAccessibleContrastColor(
        normalizeHex(worst.foreground),
        normalizeHex(worst.background),
        worst.required,
      )
    : null;

  const parts = [
    `${failed} of ${checked} text elements fail WCAG AA (${passRate}% pass)`,
  ];
  if (tokenAttributed.length) {
    parts.push(
      `${tokenAttributed.length} failing colour pair(s) come from design system tokens, not page overrides`,
    );
  }
  if (sweep.unresolvedCount) {
    parts.push(
      `${sweep.unresolvedCount} element(s) need a manual check — background could not be resolved`,
    );
  }

  return {
    id: "color-contrast",
    criterion: "1.4.3 Colour Contrast \u00b7 AA",
    question: "Is the text dark enough against its background?",
    name: "Colour Contrast (WCAG AA)",
    status: pass ? "pass" : "fail",
    result: pass ? "pass" : "fail",
    severity: pass ? null : "serious",
    measured: `${passed} / ${checked} (${passRate}%)`,
    required: `${checked} / ${checked} (100%)`,
    afterFix: "100% pass",
    gauge: worst
      ? {
          measuredVal: `${worst.ratio} : 1`,
          requiredVal: `${worst.required.toFixed(2)} : 1`,
          afterFixVal: fixHint ? `${fixHint.ratio} : 1` : "\u2265 4.50 : 1",
          fg: worst.foreground,
          bg: worst.background,
          fixFg: fixHint?.hex,
        }
      : undefined,
    message: parts.join(". "),
    selector: worst?.selectors?.[0] || null,
    details: {
      checked,
      passed,
      failed,
      passRate,
      distinctFailingPairs: failingPairs.length,
      failingPairs: failingPairs.slice(0, 20),
      tokenAttributed: tokenAttributed.slice(0, 10),
      unresolvedCount: sweep.unresolvedCount || 0,
      unresolved: sweep.unresolved || [],
      axeNodeCount,
    },
  };
}

/**
 * Is this colour a design system token? Matches on RESOLVED VALUE,
 * never on token name — the library can have multiple aliases per value.
 */
function findTokenForColor(colorStr) {
  const hex = normalizeHex(colorStr);
  if (!hex) return null;
  const target = hex.toLowerCase();
  const semantic = SAMPLE_TOKENS?.colorSemantic || {};
  for (const [name, value] of Object.entries(semantic)) {
    if (String(value).toLowerCase() === target) return { name, value };
  }
  return null;
}

function checkFocusIndicators(pageData) {
  const f = pageData.accessibility?.focusIndicators || {};
  const total = f.totalFocusable || 0;
  const missing = f.withoutIndicatorCount || 0;
  const selectors = f.focusScopedSelectors?.length
    ? f.focusScopedSelectors
    : f.suppressingSelectors || [];

  // Measured state beats inferred state: a page can suppress outlines in CSS
  // and still be fine if it substitutes a box-shadow, and can have no
  // suppressing rule yet still show nothing. Count what is actually computed.
  const fail = missing > 0;
  const withVisible = Math.max(total - missing, 0);

  // Deliberate :focus removal is the actionable part — it is a decision
  // someone made, not an inherited default.
  const deliberate = f.focusScopedSelectors?.length || 0;

  const parts = [];
  if (fail) {
    parts.push(
      `${missing} of ${total} focusable elements have no visible focus indicator`,
    );
    if (deliberate) {
      parts.push(
        `${deliberate} CSS rule(s) remove the outline on :focus specifically`,
      );
    } else if (f.suppressingRuleCount) {
      parts.push(`${f.suppressingRuleCount} CSS rule(s) suppress the outline`);
    }
  } else {
    parts.push(`All ${total} focusable elements show a focus indicator`);
  }
  if (f.stylesheetsBlocked) {
    parts.push(
      `${f.stylesheetsBlocked} cross-origin stylesheet(s) unreadable — rule list may be incomplete`,
    );
  }

  return {
    id: "focus-visible",
    criterion: "2.4.7 Focus Visible \u00b7 AA",
    question: "Can someone see where they are when tabbing?",
    name: "Focus Indicators",
    status: fail ? "fail" : "pass",
    result: fail ? "fail" : "pass",
    severity: fail ? "critical" : null,
    measured: total
      ? `${withVisible} / ${total} focusable elements`
      : "no focusable elements found",
    required: `${total} / ${total} (every focusable element)`,
    afterFix: "outline: 2px solid #1b4dd8; outline-offset: 2px",
    gauge: {
      measuredVal: `${withVisible} / ${total}`,
      requiredVal: `${total} / ${total}`,
      afterFixVal: `${total} / ${total}`,
    },
    message: parts.join(". "),
    // Anchor the finding to a REAL element that fails. The suppressing CSS
    // rules are stylesheet selectors and often carry :focus, which
    // querySelector cannot match unless that element happens to be focused
    // right then — using one as the anchor got this finding thrown out by
    // the live-DOM validator even though the check had failed.
    selector: f.withoutIndicator?.[0] || null,
    // The CSS rules stay here: this is the developer's work queue.
    offendingSelectors: selectors,
    failingElements: f.withoutIndicator || [],
    details: {
      totalFocusable: total,
      withoutIndicatorCount: missing,
      withoutIndicator: f.withoutIndicator || [],
      suppressingSelectors: f.suppressingSelectors || [],
      focusScopedSelectors: f.focusScopedSelectors || [],
      stylesheetsRead: f.stylesheetsRead,
      stylesheetsBlocked: f.stylesheetsBlocked,
    },
  };
}

function checkSkipNavigation(pageData) {
  // Read both collector fields — navigation.skipLinks and accessibility
  // .hasSkipNav are populated by different extractors and either may be set.
  const hasSkip = Boolean(
    pageData.navigation?.skipLinks || pageData.accessibility?.hasSkipNav,
  );

  return {
    id: "skip-link",
    criterion: "2.4.1 Bypass Blocks · A",
    question: "Is there a skip link to jump past the navigation?",
    name: "Skip Navigation",
    // 2.4.1 is a Level A criterion with no partial credit: a page either
    // offers a bypass mechanism or it does not. Reporting absence as a
    // warning understated it.
    status: hasSkip ? "pass" : "fail",
    result: hasSkip ? "pass" : "fail",
    severity: hasSkip ? null : "serious",
    measured: hasSkip ? "1 bypass mechanism" : "0 bypass mechanisms",
    required: "≥ 1 bypass mechanism",
    afterFix: "Skip to main content link (first tab stop)",
    gauge: {
      measuredVal: hasSkip ? "1" : "0",
      requiredVal: "1",
      afterFixVal: "1",
    },
    message: hasSkip
      ? "Skip navigation link found"
      : "No skip navigation link detected",
    selector: pageData.navigation?.navSelector || "header, .header, nav",
    details: {},
  };
}

function checkAltText(pageData) {
  const images = pageData.content?.images || [];
  const total = images.length;
  const withAlt = images.filter((i) => i.hasAlt).length;

  if (total === 0) {
    return {
      id: "image-alt",
      criterion: "1.1.1 Non-text Content · A",
      question: "Does every image describe itself?",
      name: "Image Alt Text",
      status: "pass",
      result: "pass",
      severity: null,
      measured: "0 images",
      required: "all",
      afterFix: "pass",
      message: "No images found on page",
      details: { total: 0 },
    };
  }

  const ratio = withAlt / total;
  const pass = ratio >= 1;
  const warn = ratio >= 0.8;
  const failingImg = images.find((i) => !i.hasAlt);

  return {
    id: "image-alt",
    criterion: "1.1.1 Non-text Content · A",
    question: "Does every image describe itself?",
    name: "Image Alt Text",
    status: pass ? "pass" : warn ? "warning" : "fail",
    result: pass ? "pass" : warn ? "warn" : "fail",
    severity: pass ? null : "moderate",
    measured: `${withAlt} / ${total} (${Math.round(ratio * 100)}%)`,
    required: `${total} / ${total} (100%)`,
    afterFix: `${total} / ${total} described or marked decorative`,
    gauge: {
      measuredVal: `${withAlt} / ${total} (${Math.round(ratio * 100)}%)`,
      requiredVal: `${total} / ${total} (100%)`,
      afterFixVal: `${total} / ${total}`,
    },
    message: `${withAlt}/${total} images have alt text (${Math.round(ratio * 100)}%)`,
    selector: failingImg?.selector || "img:not([alt])",
    details: { total, withAlt, withoutAlt: total - withAlt },
  };
}

function checkHeadingHierarchy(pageData) {
  const headings = pageData.structure?.headings || [];
  if (headings.length === 0) {
    return {
      id: "heading-order",
      criterion: "2.4.6 Headings and Labels · AA",
      question: "Do the headings form a sensible outline?",
      name: "Heading Hierarchy",
      status: "warning",
      result: "warn",
      severity: "moderate",
      measured: "0 headings",
      required: "≥ 1 H1 and sequential outline",
      afterFix: "H1 present",
      message: "No headings found on page",
      details: { headings: [] },
    };
  }

  const h1Count = headings.filter((h) => h.level === 1).length;
  let skipped = false;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) skipped = true;
  }
  const pass = h1Count === 1 && !skipped;
  const warn = h1Count > 0;

  return {
    id: "heading-order",
    criterion: "2.4.6 Headings and Labels · AA",
    question: "Do the headings form a sensible outline?",
    name: "Heading Hierarchy",
    status: pass ? "pass" : warn ? "warning" : "fail",
    result: pass ? "pass" : warn ? "warn" : "fail",
    severity: pass ? null : "moderate",
    measured:
      h1Count === 0
        ? "0 H1"
        : h1Count > 1
          ? `${h1Count} H1s`
          : skipped
            ? "Skipped levels"
            : "Sequential",
    required: "1 H1, sequential H2-H6",
    afterFix: "1 H1, sequential H2-H6",
    message: pass
      ? `${headings.length} headings in correct order`
      : `Heading structure issues detected`,
    details: { headingCount: headings.length, h1Count },
  };
}

function checkInteractiveLabels(pageData) {
  const a = pageData.accessibility || {};
  const unlabeled = a.unlabeledInteractives || [];
  const count = a.unlabeledInteractiveCount ?? unlabeled.length;
  const total = a.totalInteractiveElements || 0;
  const pass = count === 0;

  // Controls that looked named only because the old name resolver fell back
  // to value or placeholder. Neither is an accessible name.
  const falselyNamed = unlabeled.filter(
    (u) => u.hasPlaceholder || u.hasValue,
  ).length;

  const parts = [
    pass
      ? `All ${total} interactive elements have accessible names`
      : `${count} of ${total} interactive elements have no accessible name`,
  ];
  if (falselyNamed) {
    parts.push(
      `${falselyNamed} carry only a placeholder or value, which assistive tech does not announce as a name`,
    );
  }

  return {
    id: "button-name",
    criterion: "4.1.2 Name, Role, Value \u00b7 A",
    question: "Do all buttons, links and inputs have accessible names?",
    name: "Interactive Element Labels",
    status: pass ? "pass" : "fail",
    // Any unnamed control fails. The old version warned at <= 3, so exactly
    // three unnamed calculator inputs reported as a warning.
    result: pass ? "pass" : "fail",
    severity: pass ? null : "serious",
    measured: `${Math.max(total - count, 0)} / ${total} named`,
    required: `${total} / ${total} named`,
    afterFix: "Every control carries an accessible name",
    gauge: {
      measuredVal: `${Math.max(total - count, 0)} / ${total}`,
      requiredVal: `${total} / ${total}`,
      afterFixVal: `${total} / ${total}`,
    },
    message: parts.join(". "),
    selector: unlabeled[0]?.element || null,
    offendingSelectors: unlabeled.map((u) => u.element).slice(0, 20),
    details: {
      total,
      unlabeledCount: count,
      placeholderOrValueOnly: falselyNamed,
      unlabeled: unlabeled.slice(0, 20),
    },
  };
}

function checkLandmarks(pageData) {
  const landmarks = pageData.structure?.landmarks || [];
  const roles = landmarks.map((l) => l.role);
  const hasMain = roles.includes("main");
  const pass = hasMain;

  return {
    id: "landmarks",
    criterion: "1.3.1 Info and Relationships · A",
    question: "Does the page use ARIA landmarks?",
    name: "ARIA Landmarks",
    status: pass ? "pass" : "warning",
    result: pass ? "pass" : "warn",
    severity: pass ? null : "moderate",
    measured: `${landmarks.length} landmarks (${hasMain ? "has <main>" : "no <main>"})`,
    required: "≥ 1 main landmark",
    afterFix: "Add <main> landmark",
    message: `${landmarks.length} landmarks found`,
    details: { landmarkCount: landmarks.length, hasMain },
  };
}

function checkTabOrder(pageData) {
  const issues = pageData.accessibility?.tabOrderIssues || [];
  const pass = issues.length === 0;

  return {
    id: "tabindex",
    criterion: "2.4.3 Focus Order · A",
    question: "Does the tab order follow natural reading order?",
    name: "Tab Order",
    status: pass ? "pass" : "warning",
    result: pass ? "pass" : "warn",
    severity: pass ? null : "serious",
    measured: pass ? "0 positive tabindex" : `${issues.length} positive`,
    required: "0 positive tabindex",
    afterFix: "Remove positive tabindex values",
    message: pass
      ? "No positive tabindex values found"
      : `${issues.length} elements use positive tabindex`,
    details: { issues },
  };
}

function checkLanguageAttribute(pageData) {
  const hasLang = !!pageData.accessibility?.hasLangAttr;
  const lang = pageData.meta?.lang || "";

  return {
    id: "html-lang",
    criterion: "3.1.1 Language of Page · A",
    question: "Does <html> carry a valid lang attribute?",
    name: "Language Attribute",
    status: hasLang ? "pass" : "fail",
    result: hasLang ? "pass" : "fail",
    severity: hasLang ? null : "moderate",
    measured: hasLang ? lang || "set" : "none",
    required: "set on <html>",
    afterFix: 'Set lang="en" on <html>',
    message: hasLang
      ? `Language set to "${lang}"`
      : "No lang attribute on <html> element",
    selector: "html",
    details: { lang },
  };
}

function checkFormLabels(pageData) {
  const base = {
    id: "label",
    criterion: "3.3.2 Labels or Instructions \u00b7 A",
    question: "Do all form fields carry descriptive labels?",
    name: "Form Field Labels",
  };

  // Every form control on the page, whether or not it sits inside a <form>.
  // The old version walked <form> tags only, so a page with zero <form>
  // elements and four unlabelled inputs reported "n/a — no forms".
  const controls = pageData.structure?.formControls || [];

  if (controls.length === 0) {
    return {
      ...base,
      status: "pass",
      result: "n/a",
      severity: null,
      measured: "no form controls on page",
      required: "—",
      afterFix: "—",
      message: "No input, select or textarea elements found",
      details: { total: 0 },
    };
  }

  const labelled = controls.filter((c) => c.labelled);
  const unlabelled = controls.filter((c) => !c.labelled);
  const placeholderOnly = unlabelled.filter((c) => c.placeholderOnly);
  const standalone = unlabelled.filter((c) => !c.inForm);
  const pass = unlabelled.length === 0;

  const parts = [
    `${labelled.length} of ${controls.length} form controls have a label`,
  ];
  if (placeholderOnly.length) {
    parts.push(
      `${placeholderOnly.length} rely on a placeholder, which disappears on input and is not an accessible name`,
    );
  }
  if (standalone.length) {
    parts.push(
      `${standalone.length} sit outside any <form> element`,
    );
  }

  return {
    ...base,
    status: pass ? "pass" : "fail",
    // Any unlabelled control is a failure. There is no threshold at which an
    // input a screen reader cannot announce becomes acceptable.
    result: pass ? "pass" : "fail",
    severity: pass ? null : "serious",
    measured: `${labelled.length} / ${controls.length}`,
    required: `${controls.length} / ${controls.length}`,
    afterFix: "Every control has a <label for> or aria-label",
    gauge: {
      measuredVal: `${labelled.length} / ${controls.length}`,
      requiredVal: `${controls.length} / ${controls.length}`,
      afterFixVal: `${controls.length} / ${controls.length}`,
    },
    message: parts.join(". "),
    selector: unlabelled[0]?.selector || null,
    offendingSelectors: unlabelled.map((c) => c.selector).slice(0, 20),
    details: {
      total: controls.length,
      labelled: labelled.length,
      unlabelled: unlabelled.length,
      placeholderOnly: placeholderOnly.length,
      standaloneCount: standalone.length,
      unlabelledFields: unlabelled.slice(0, 20),
    },
  };
}

export function checkErrorPrevention(pageData) {
  // WCAG 3.3.4 (Legal, Financial, Data) requires flow scope if page has no binding transaction form
  const forms = pageData.structure?.forms || [];
  return {
    id: "error-prevention-334",
    criterion:
      "3.3.4 Error Prevention — Legal, Financial, Data · AA",
    question:
      "Can someone review and correct before a financial submission commits?",
    name: "Error Prevention (Legal/Financial)",
    status: "pass",
    result: "n/a",
    severity: null,
    measured: "not assessed — requires journey scope",
    required: "Landing → Details → Application → Confirmation",
    afterFix: "Review & confirm step before submission commits",
    gauge: {
      measuredVal: "1 of 4 pages",
      requiredVal: "4 of 4",
      afterFixVal: "4 of 4",
    },
    message:
      "Single-page scope cannot verify end-to-end confirmation. Requires Flow Analysis across full journey.",
    details: { requiresJourneyScope: true, formsCount: forms.length },
  };
}
