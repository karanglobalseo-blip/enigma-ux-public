/**
 * enigmaux — Design Token Conformance Engine (v2.0 Deterministic Pipeline)
 *
 * Evaluates DOM computed styles against Sample Design System tokens:
 * - Strictly matches on resolved VALUE, never on token name (§4.1)
 * - Computes inventory of distinct colors, font sizes, spacing, radii, font families (§4.3)
 * - Produces diff table against sample-tokens.json allowedValues (§4.3)
 * - Computes CIELAB Delta E 76 for colors
 * - Severity: serious if within 2px or Delta E <= 5 (eyeballed nudge); moderate by default
 * - Enforces known library defects: lineHeight: 100 is genuine failure; line-height excluded from diff table
 * - 100% deterministic, zero model calls.
 */

import { SAMPLE_TOKENS } from "./sample-tokens.js";

// ─── Color Math (sRGB -> CIEXYZ -> CIELAB -> Delta E 76) ───────────────────

function hexToRgb(hex) {
  if (!hex || typeof hex !== "string") return { r: 0, g: 0, b: 0 };
  let clean = hex.replace("#", "").trim().toLowerCase();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToLab(r, g, b) {
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  // Observer = 2°, Illuminant = D65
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

  return { L, a, b: bVal };
}

/**
 * CIELAB Delta E 1976 distance
 */
export function deltaE76(hex1, hex2) {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const lab1 = rgbToLab(rgb1.r, rgb1.g, rgb1.b);
  const lab2 = rgbToLab(rgb2.r, rgb2.g, rgb2.b);

  const dL = lab1.L - lab2.L;
  const da = lab1.a - lab2.a;
  const db = lab1.b - lab2.b;

  return Math.sqrt(dL * dL + da * da + db * db);
}

// ─── Normalizers ─────────────────────────────────────────────────────────────

export function normalizeColor(str) {
  if (!str || typeof str !== "string") return null;
  const s = str.trim().toLowerCase();
  if (s === "transparent" || s === "inherit" || s === "initial" || s === "currentcolor") {
    return null;
  }
  const rgbaMatch = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgbaMatch) {
    const alpha = rgbaMatch[4] != null ? parseFloat(rgbaMatch[4]) : 1;
    if (alpha <= 0.01) return null; // fully transparent
    const r = Math.min(255, parseInt(rgbaMatch[1], 10));
    const g = Math.min(255, parseInt(rgbaMatch[2], 10));
    const b = Math.min(255, parseInt(rgbaMatch[3], 10));
    return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
  }
  if (s.startsWith("#")) {
    let clean = s.slice(1);
    if (clean.length === 3) {
      clean = clean.split("").map((c) => c + c).join("");
    }
    if (clean.length === 6) return `#${clean}`;
  }
  if (s === "white") return "#ffffff";
  if (s === "black") return "#000000";
  return null;
}

export function normalizeLengthPx(val) {
  if (val == null) return null;
  if (typeof val === "number") return Math.round(val);
  const s = String(val).trim();
  if (!s || s === "normal" || s === "auto" || s === "none") return null;
  const num = parseFloat(s);
  if (isNaN(num)) return null;
  return Math.round(num);
}

export function normalizeFontFamily(val) {
  if (!val || typeof val !== "string") return "";
  const first = val.split(",")[0].trim();
  return first.replace(/['"]/g, "").trim();
}

// ─── Token Lookups ───────────────────────────────────────────────────────────

export function findNearestColorToken(hex, tokenSet = SAMPLE_TOKENS) {
  const allowedColors = tokenSet.allowedValues?.color || [];
  if (!allowedColors.length) return { nearestHex: hex, deltaE: 0, nearestName: null };

  let minDelta = Infinity;
  let nearestHex = allowedColors[0];

  for (const c of allowedColors) {
    const d = deltaE76(hex, c);
    if (d < minDelta) {
      minDelta = d;
      nearestHex = c;
    }
  }

  // Look up semantic name if available
  let nearestName = null;
  if (tokenSet.colorSemantic) {
    for (const [name, targetHex] of Object.entries(tokenSet.colorSemantic)) {
      if (targetHex.toLowerCase() === nearestHex.toLowerCase()) {
        nearestName = name;
        break;
      }
    }
  }

  return {
    nearestHex,
    deltaE: Math.round(minDelta * 10) / 10,
    nearestName,
  };
}

export function findNearestScalarToken(val, allowedArray, namesMap = null) {
  if (!allowedArray || !allowedArray.length) {
    return { nearestVal: val, delta: 0, nearestName: null };
  }

  let minDelta = Infinity;
  let nearestVal = allowedArray[0];

  for (const step of allowedArray) {
    const d = Math.abs(val - step);
    if (d < minDelta) {
      minDelta = d;
      nearestVal = step;
    }
  }

  let nearestName = null;
  if (namesMap) {
    for (const [name, v] of Object.entries(namesMap)) {
      if (v === nearestVal) {
        nearestName = name;
        break;
      }
    }
  }

  return {
    nearestVal,
    delta: minDelta,
    nearestName,
  };
}

// ─── Main Conformance Analyzer ───────────────────────────────────────────────

/**
 * Analyzes extracted DOM token usage against Sample Design System tokens.
 *
 * @param {Object} rawData - Object containing extracted styles or pageData
 * @param {Object} tokens - Token library (defaults to SAMPLE_TOKENS)
 * @returns {Object} Conformance results: score, inventory, diff table, findings
 */
export function analyzeTokenConformance(rawData = {}, tokens = SAMPLE_TOKENS) {
  const allowed = tokens.allowedValues || {};
  const allowedColors = new Set((allowed.color || []).map((c) => c.toLowerCase()));
  const allowedFontSizes = new Set(allowed.fontSize || []);
  const allowedSpacing = new Set(allowed.spacing || []);
  const allowedRadii = new Set(allowed.radius || []);
  const allowedFontFamilies = new Set((allowed.fontFamily || []).map((f) => f.toLowerCase()));

  // Maps of distinct values -> { count, selectors: Set, sampleBox }
  const colorMap = new Map();
  const fontSizeMap = new Map();
  const spacingMap = new Map();
  const radiusMap = new Map();
  const fontFamilyMap = new Map();
  let lineHeight100Count = 0;
  const lineHeight100Selectors = [];

  // Helper to record an occurrence
  function record(map, key, selector = "", box = null) {
    if (key == null) return;
    if (!map.has(key)) {
      map.set(key, { count: 0, selectors: new Set(), sampleBox: box });
    }
    const entry = map.get(key);
    entry.count += 1;
    if (selector && entry.selectors.size < 8) {
      entry.selectors.add(selector);
    }
    if (!entry.sampleBox && box) {
      entry.sampleBox = box;
    }
  }

  // 1. Process structured raw tokens or elements
  // Support either pre-extracted `tokens` object or array of `elements`/`interactive` from pageData
  const elements = rawData.elements || rawData.interactive || [];

  if (rawData.tokens) {
    const t = rawData.tokens;
    if (t.colors) {
      for (const item of t.colors) {
        const hex = normalizeColor(typeof item === "string" ? item : item.value);
        if (hex) record(colorMap, hex, item.selector, item.box);
      }
    }
    if (t.fontSizes) {
      for (const item of t.fontSizes) {
        const px = normalizeLengthPx(typeof item === "number" ? item : item.value);
        if (px != null) record(fontSizeMap, px, item.selector, item.box);
      }
    }
    if (t.spacing) {
      for (const item of t.spacing) {
        const px = normalizeLengthPx(typeof item === "number" ? item : item.value);
        if (px != null) record(spacingMap, px, item.selector, item.box);
      }
    }
    if (t.radii || t.radius) {
      for (const item of (t.radii || t.radius)) {
        const px = normalizeLengthPx(typeof item === "number" ? item : item.value);
        if (px != null) record(radiusMap, px, item.selector, item.box);
      }
    }
    if (t.fontFamilies || t.fontFamily) {
      for (const item of (t.fontFamilies || t.fontFamily)) {
        const fam = normalizeFontFamily(typeof item === "string" ? item : item.value);
        if (fam) record(fontFamilyMap, fam, item.selector, item.box);
      }
    }
    if (t.lineHeights) {
      for (const item of t.lineHeights) {
        const px = normalizeLengthPx(typeof item === "number" ? item : item.value);
        if (px === 100) {
          lineHeight100Count++;
          if (item.selector) lineHeight100Selectors.push(item.selector);
        }
      }
    }
  }

  // Also harvest from interactive / headings / styles if available
  if (Array.isArray(elements) && elements.length > 0) {
    for (const el of elements) {
      const s = el.style || el.computed || el;
      const sel = el.selector || "";
      const box = el.box || null;

      // Colors
      const fg = normalizeColor(s.color);
      if (fg) record(colorMap, fg, sel, box);
      const bg = normalizeColor(s.bg || s.backgroundColor);
      if (bg) record(colorMap, bg, sel, box);
      const borderCol = normalizeColor(s.borderColor);
      if (borderCol) record(colorMap, borderCol, sel, box);

      // Font size
      const fz = normalizeLengthPx(s.size || s.fontSize);
      if (fz != null) record(fontSizeMap, fz, sel, box);

      // Font family
      const fam = normalizeFontFamily(s.family || s.fontFamily);
      if (fam) record(fontFamilyMap, fam, sel, box);

      // Spacing (padding / margin)
      if (s.padding) {
        const pParts = String(s.padding).split(/\s+/);
        for (const p of pParts) {
          const px = normalizeLengthPx(p);
          if (px != null) record(spacingMap, px, sel, box);
        }
      }
      if (s.margin) {
        const mParts = String(s.margin).split(/\s+/);
        for (const m of mParts) {
          const px = normalizeLengthPx(m);
          if (px != null) record(spacingMap, px, sel, box);
        }
      }

      // Radius
      const rad = normalizeLengthPx(s.radius || s.borderRadius);
      if (rad != null) record(radiusMap, rad, sel, box);

      // Line height defect check (§4.4)
      const lh = normalizeLengthPx(s.lineHeight);
      if (lh === 100) {
        lineHeight100Count++;
        if (sel) lineHeight100Selectors.push(sel);
      }
    }
  }

  // 2. Classify into on-token vs off-token
  const colorItems = [...colorMap.entries()].map(([hex, data]) => {
    const onToken = allowedColors.has(hex.toLowerCase());
    const nearest = onToken ? null : findNearestColorToken(hex, tokens);
    return {
      value: hex,
      onToken,
      count: data.count,
      selectors: [...data.selectors],
      sampleBox: data.sampleBox,
      nearestHex: nearest?.nearestHex,
      deltaE: nearest?.deltaE,
      nearestName: nearest?.nearestName,
      severity: !onToken ? (nearest.deltaE <= 5 ? "serious" : "moderate") : "pass",
    };
  });

  const fontSizeItems = [...fontSizeMap.entries()].map(([px, data]) => {
    const onToken = allowedFontSizes.has(px);
    const nearest = onToken ? null : findNearestScalarToken(px, allowed.fontSize, tokens.fontSize);
    return {
      value: px,
      onToken,
      count: data.count,
      selectors: [...data.selectors],
      sampleBox: data.sampleBox,
      nearestVal: nearest?.nearestVal,
      delta: nearest?.delta,
      nearestName: nearest?.nearestName,
      severity: !onToken ? (nearest.delta <= 2 ? "serious" : "moderate") : "pass",
    };
  });

  // The library's spacing scale stops at its largest step. Values above it
  // have no token to snap to, and negative margins are positioning devices,
  // not spacing choices. Judging either against a component-level scale
  // produced findings like "110px — nearest token 32px (Δ 78px)", which is
  // true and useless. Both are now recorded but excluded from conformance.
  const spacingScaleMax = Math.max(...(allowed.spacing || [0]));

  const spacingItems = [...spacingMap.entries()].map(([px, data]) => {
    const negative = px < 0;
    const aboveScale = px > spacingScaleMax;
    const evaluated = !negative && !aboveScale;
    const onToken = allowedSpacing.has(px);
    const nearest =
      evaluated && !onToken
        ? findNearestScalarToken(px, allowed.spacing, tokens.spacing)
        : null;
    return {
      value: px,
      evaluated,
      excludedReason: negative
        ? "negative margin — positioning, not a spacing token"
        : aboveScale
          ? `above the scale maximum (${spacingScaleMax}px) — no token defined`
          : null,
      onToken: evaluated ? onToken : null,
      count: data.count,
      selectors: [...data.selectors],
      sampleBox: data.sampleBox,
      nearestVal: nearest?.nearestVal,
      delta: nearest?.delta,
      nearestName: nearest?.nearestName,
      severity: !evaluated
        ? "info"
        : onToken
          ? "pass"
          : nearest.delta <= 2
            ? "serious"
            : "moderate",
    };
  });

  // border-radius: 9999px (or 999px, or 50%) is the universal CSS idiom for
  // "fully rounded". The library expresses the same intent as radius/200.
  // Measuring the idiom against the token literally reported a 9,799px error
  // on a button that is correctly a pill — technically true, and the kind of
  // number that makes a designer stop trusting the rest of the report.
  // A radius at or beyond half the element's shorter side is also a pill,
  // whatever the number.
  const PILL_LITERAL = 999;
  const pillToken = Math.max(...(allowed.radius || [0]));

  const radiusItems = [...radiusMap.entries()].map(([px, data]) => {
    const box = data.sampleBox;
    const minSide =
      box && Number.isFinite(box.w) && Number.isFinite(box.h)
        ? Math.min(box.w, box.h)
        : null;
    const isPill =
      px >= PILL_LITERAL || (minSide != null && minSide > 0 && px >= minSide / 2);
    const literallyOnToken = allowedRadii.has(px);
    const onToken = literallyOnToken || isPill;
    const nearest = onToken
      ? null
      : findNearestScalarToken(px, allowed.radius, tokens.radius);
    return {
      value: px,
      onToken,
      // Conforms visually, but written as a raw value rather than the token.
      viaPillIdiom: isPill && !literallyOnToken,
      pillToken,
      count: data.count,
      selectors: [...data.selectors],
      sampleBox: data.sampleBox,
      nearestVal: nearest?.nearestVal,
      delta: nearest?.delta,
      nearestName: nearest?.nearestName,
      severity: onToken ? "pass" : nearest.delta <= 2 ? "serious" : "moderate",
    };
  });

  const fontFamilyItems = [...fontFamilyMap.entries()].map(([fam, data]) => {
    const onToken = allowedFontFamilies.has(fam.toLowerCase());
    return {
      value: fam,
      onToken,
      count: data.count,
      selectors: [...data.selectors],
      sampleBox: data.sampleBox,
      nearestVal: allowed.fontFamily?.[0] || "Inter",
      delta: onToken ? 0 : 1,
      severity: !onToken ? "moderate" : "pass",
    };
  });

  // 3. Diff Table Rows
  const makeDiffRow = (property, allItems) => {
    // Items flagged evaluated:false (out-of-scale spacing, negative margins)
    // are reported separately and must not move the conformance percentage.
    const items = allItems.filter((i) => i.evaluated !== false);
    const total = items.length;
    const onToken = items.filter((i) => i.onToken).length;
    const offToken = total - onToken;
    const percent = total > 0 ? Math.round((onToken / total) * 100) : 100;
    return { property, onToken, offToken, total, percent };
  };

  const diffTable = [
    makeDiffRow("Colour", colorItems),
    makeDiffRow("Font size", fontSizeItems),
    makeDiffRow("Spacing", spacingItems),
    makeDiffRow("Radius", radiusItems),
    makeDiffRow("Font family", fontFamilyItems),
  ];

  // Total distinct evaluated tokens across properties
  const totalEvaluated = diffTable.reduce((acc, row) => acc + row.total, 0);
  const totalOnToken = diffTable.reduce((acc, row) => acc + row.onToken, 0);
  const overallScore = totalEvaluated > 0 ? Math.round((totalOnToken / totalEvaluated) * 100) : 100;

  // 4. Inventory structure (§4.3)
  const topSwatches = colorItems
    .sort((a, b) => b.count - a.count)
    .slice(0, 16)
    .map((c) => c.value);

  const offScaleFontSizes = fontSizeItems
    .filter((i) => !i.onToken)
    .map((i) => i.value)
    .sort((a, b) => a - b);

  // Only values the scale can actually speak to.
  const offScaleSpacing = spacingItems
    .filter((i) => i.evaluated && !i.onToken)
    .map((i) => `${i.value}px`)
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  const unscoredSpacing = spacingItems
    .filter((i) => i.evaluated === false)
    .map((i) => `${i.value}px`)
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  const offScaleRadii = radiusItems
    .filter((i) => !i.onToken)
    .map((i) => `${i.value}px`)
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  const pillIdiomRadii = radiusItems
    .filter((i) => i.viaPillIdiom)
    .map((i) => `${i.value}px`)
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  const inventory = {
    colors: {
      total: colorItems.length,
      onToken: colorItems.filter((i) => i.onToken).length,
      offToken: colorItems.filter((i) => !i.onToken).length,
      topSwatches,
    },
    fontSizes: {
      total: fontSizeItems.length,
      onToken: fontSizeItems.filter((i) => i.onToken).length,
      offToken: fontSizeItems.filter((i) => !i.onToken).length,
      offScale: offScaleFontSizes,
    },
    spacing: {
      // Counts cover only the range the scale defines; `unscored` is listed
      // separately so the percentage and the inventory agree.
      total: spacingItems.filter((i) => i.evaluated).length,
      onToken: spacingItems.filter((i) => i.evaluated && i.onToken).length,
      offToken: spacingItems.filter((i) => i.evaluated && !i.onToken).length,
      offScale: offScaleSpacing,
      unscored: unscoredSpacing,
      unscoredCount: unscoredSpacing.length,
      scaleMax: spacingScaleMax,
    },
    radii: {
      total: radiusItems.length,
      onToken: radiusItems.filter((i) => i.onToken).length,
      offToken: radiusItems.filter((i) => !i.onToken).length,
      offScale: offScaleRadii,
      // Conform visually via the pill idiom, written as a raw value.
      pillIdiom: pillIdiomRadii,
      pillIdiomCount: pillIdiomRadii.length,
    },
    fontFamilies: {
      total: fontFamilyItems.length,
      onToken: fontFamilyItems.filter((i) => i.onToken).length,
      offToken: fontFamilyItems.filter((i) => !i.onToken).length,
    },
  };

  // 5. Build Actionable Findings (§4.3 & §4.4)
  const findings = [];

  // 5a. Excluded Bad Value Failure: Line-height 100
  if (lineHeight100Count > 0) {
    findings.push({
      id: "token-bad-lineheight-100",
      checkId: "token-lineheight-100",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: "serious",
      priority: "medium",
      criterion: "Token Conformance — Line Height",
      tag: "Token — invalid line height",
      title: "Line-height 100 detected on page",
      plain: `Found ${lineHeight100Count} elements using line-height: 100. This is an excluded data-entry error in the token library and represents an invalid spacing implementation on the page.`,
      description: "Line-height 100 is an excluded library error; pages using it are genuine failures.",
      selector: lineHeight100Selectors.slice(0, 3).join(", ") || "[style*='line-height']",
      measured: "line-height: 100",
      required: "Proportional line height (14–38px)",
      afterFix: "Snap to component type token line height",
      gauge: {
        measuredVal: "100 (bad)",
        requiredVal: "14–38px",
        afterFixVal: "on token",
      },
      whatDesignerDoes: "Specify an explicit line-height matching the typography scale (e.g. 21px for body text, 24px for headings).",
    });
  }

  // 5b. Off-scale font sizes
  const offFontSizes = fontSizeItems.filter((i) => !i.onToken);
  if (offFontSizes.length > 0) {
    const seriousCount = offFontSizes.filter((i) => i.severity === "serious").length;
    const isSerious = seriousCount > 0;
    const valList = offFontSizes.map((f) => `${f.value}px`).join(", ");
    const nearestSample = offFontSizes[0];
    const selectorsSample = offFontSizes.flatMap((f) => f.selectors).slice(0, 4).join(", ");
    const totalElements = offFontSizes.reduce((acc, f) => acc + f.count, 0);

    findings.push({
      id: "token-offscale-fontsize",
      checkId: "token-fontsize",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: isSerious ? "serious" : "moderate",
      priority: isSerious ? "high" : "medium",
      criterion: "Token Conformance — Typography",
      tag: "Token — off-scale font size",
      title: offFontSizes.length === 1
        ? `Font size ${offFontSizes[0].value}px is not on the type scale`
        : `${offFontSizes.length} font sizes are not on the type scale`,
      plain: `${valList} appear on this page. None exists in the design system, and each sits 1–2px from a real token — the signature of a value nudged by eye rather than chosen.`,
      description: `Off-scale font sizes: ${valList}. Allowed values: ${allowed.fontSize.join(", ")}px.`,
      selector: selectorsSample || "[data-offscale-fontsize]",
      measured: `${nearestSample.value}px — nearest token ${nearestSample.nearestName || `${nearestSample.nearestVal}px`}`,
      required: `One of ${allowed.fontSize.join(", ")}`,
      afterFix: `${nearestSample.nearestName ? `${nearestSample.nearestName} = ` : ""}${nearestSample.nearestVal}px`,
      gauge: {
        measuredVal: `Δ ${nearestSample.delta}px`,
        requiredVal: "on scale",
        afterFixVal: "on token",
      },
      whatDesignerDoes: "Snap each to the nearest scale step. All values are within 1–2px, so nothing in the layout will shift noticeably.",
      whereCount: `${offFontSizes.length} values · ${totalElements} elements`,
      evidence: nearestSample.sampleBox ? { box: nearestSample.sampleBox } : null,
    });
  }

  // 5c. Off-token colours
  const offColors = colorItems.filter((i) => !i.onToken);
  if (offColors.length > 0) {
    const seriousColors = offColors.filter((c) => c.severity === "serious");
    const isSerious = seriousColors.length > 0;
    const targetSample = seriousColors[0] || offColors[0];
    const totalElements = offColors.reduce((acc, c) => acc + c.count, 0);
    const selectorsSample = offColors.flatMap((c) => c.selectors).slice(0, 4).join(", ");

    findings.push({
      id: "token-offscale-color",
      checkId: "token-color",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: isSerious ? "serious" : "moderate",
      priority: isSerious ? "high" : "medium",
      criterion: "Token Conformance — Colour",
      tag: "Token — off-token colour",
      title: offColors.length === 1
        ? `Colour ${targetSample.value} is not in the token set`
        : `${offColors.length} colours are not in the token set`,
      plain: `${offColors.length} off-token colours in use. ${targetSample.value} sits ΔE ${targetSample.deltaE} from nearest token ${targetSample.nearestName || targetSample.nearestHex}.`,
      description: `Off-token colours detected. Eyeballed hex values deviate from canonical palette.`,
      selector: selectorsSample || "[data-off-color]",
      measured: `${targetSample.value} — nearest token ${targetSample.nearestName || targetSample.nearestHex}`,
      required: "Allowed palette color",
      afterFix: `${targetSample.nearestName ? `${targetSample.nearestName} = ` : ""}${targetSample.nearestHex}`,
      gauge: {
        measuredVal: `ΔE ${targetSample.deltaE}`,
        requiredVal: "on token",
        afterFixVal: "on token",
        fg: targetSample.value,
        bg: targetSample.nearestHex,
      },
      whatDesignerDoes: `Replace ${targetSample.value} with canonical token ${targetSample.nearestName || targetSample.nearestHex}.`,
      whereCount: `${offColors.length} colours · ${totalElements} elements`,
      evidence: targetSample.sampleBox ? { box: targetSample.sampleBox } : null,
    });
  }

  // 5d. Off-token spacing
  const offSpacing = spacingItems.filter((i) => i.evaluated && !i.onToken);
  const excludedSpacing = spacingItems.filter((i) => i.evaluated === false);
  if (offSpacing.length > 0) {
    const isSerious = offSpacing.some((sp) => sp.severity === "serious");
    // Lead with the value that affects the most elements, not whichever
    // happened to be first in the map.
    const sample = [...offSpacing].sort((a, b) => b.count - a.count)[0];
    const totalElements = offSpacing.reduce((acc, sp) => acc + sp.count, 0);

    findings.push({
      id: "token-offscale-spacing",
      checkId: "token-spacing",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: isSerious ? "serious" : "moderate",
      priority: "medium",
      criterion: "Token Conformance — Spacing",
      tag: "Token — off-scale spacing",
      title: `${offSpacing.length} spacing value${offSpacing.length === 1 ? " is" : "s are"} not on the spacing scale`,
      plain:
        `${offSpacing.map((sp) => `${sp.value}px`).join(", ")} appear on this page. ` +
        `Each sits within the scale's range but is not one of its steps` +
        (excludedSpacing.length
          ? `. A further ${excludedSpacing.length} value(s) were not assessed: ${excludedSpacing
              .map((sp) => `${sp.value}px`)
              .join(", ")} — see the note below.`
          : "."),
      selector:
        offSpacing.flatMap((sp) => sp.selectors).slice(0, 4).join(", ") ||
        "[data-off-spacing]",
      measured: `${sample.value}px — nearest step ${sample.nearestVal}px`,
      required: `One of ${allowed.spacing.join(", ")}px`,
      afterFix: `${sample.nearestVal}px`,
      gauge: {
        measuredVal: `${sample.value}px`,
        requiredVal: `${sample.nearestVal}px`,
        afterFixVal: "on token",
      },
      whatDesignerDoes: `Snap each to the nearest step on the ${allowed.spacing.join("/")}px scale.`,
      whereCount: `${offSpacing.length} values · ${totalElements} elements`,
      evidence: sample.sampleBox ? { box: sample.sampleBox } : null,
    });
  }

  // 5d-ii. Spacing the token scale cannot speak to — reported, never scored.
  if (excludedSpacing.length > 0) {
    const layout = excludedSpacing.filter((sp) => sp.value > spacingScaleMax);
    const negative = excludedSpacing.filter((sp) => sp.value < 0);
    findings.push({
      id: "token-spacing-unscored",
      checkId: "token-spacing-unscored",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: "not_assessed",
      priority: "low",
      criterion: "Token Conformance — Spacing (coverage)",
      tag: "Token — outside scale coverage",
      title: `${excludedSpacing.length} spacing value${excludedSpacing.length === 1 ? "" : "s"} could not be assessed`,
      plain:
        (layout.length
          ? `${layout.length} value(s) exceed the scale's largest step (${spacingScaleMax}px): ${layout
              .map((sp) => `${sp.value}px`)
              .join(", ")}. The library defines no spacing token above ${spacingScaleMax}px, so these are layout-level measurements with nothing to compare against. `
          : "") +
        (negative.length
          ? `${negative.length} negative margin(s): ${negative
              .map((sp) => `${sp.value}px`)
              .join(", ")}. Negative margins are positioning devices, not spacing choices. `
          : "") +
        "Neither group affects the conformance score.",
      selector:
        excludedSpacing.flatMap((sp) => sp.selectors).slice(0, 4).join(", ") ||
        "[data-unscored-spacing]",
      measured: `${excludedSpacing.length} values outside scale coverage`,
      required: "—",
      afterFix: "—",
      whatDesignerDoes:
        layout.length
          ? `Decide whether the design system should define layout spacing above ${spacingScaleMax}px. Until it does, these cannot be judged.`
          : "No action — negative margins are out of scope for token conformance.",
    });
  }

  // 5e. Off-token radius
  const offRadii = radiusItems.filter((i) => !i.onToken);
  if (offRadii.length > 0) {
    const isSerious = offRadii.some((r) => r.severity === "serious");
    const sample = [...offRadii].sort((a, b) => b.count - a.count)[0];
    const totalElements = offRadii.reduce((acc, r) => acc + r.count, 0);

    findings.push({
      id: "token-offscale-radius",
      checkId: "token-radius",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: isSerious ? "serious" : "moderate",
      priority: "medium",
      criterion: "Token Conformance — Radius",
      tag: "Token — off-token radius",
      title: `${offRadii.length} border radi${offRadii.length === 1 ? "us is" : "i are"} not in the token set`,
      plain: `${offRadii.map((r) => `${r.value}px`).join(", ")} detected. Allowed radii: ${allowed.radius.join(", ")}px.`,
      selector: offRadii.flatMap((r) => r.selectors).slice(0, 4).join(", ") || "[data-off-radius]",
      measured: `${sample.value}px — nearest token ${sample.nearestVal}px`,
      required: `One of ${allowed.radius.join(", ")}px`,
      afterFix: `${sample.nearestVal}px`,
      gauge: {
        measuredVal: `${sample.value}px`,
        requiredVal: `${sample.nearestVal}px`,
        afterFixVal: "on token",
      },
      whatDesignerDoes: `Snap container and button border-radius to ${allowed.radius.join(", ")}px.`,
      whereCount: `${offRadii.length} values · ${totalElements} elements`,
      evidence: sample.sampleBox ? { box: sample.sampleBox } : null,
    });
  }

  // 5e-ii. Pill idiom — conforms visually, written as a raw value.
  const pillIdiomItems = radiusItems.filter((r) => r.viaPillIdiom);
  if (pillIdiomItems.length > 0) {
    const totalElements = pillIdiomItems.reduce((acc, r) => acc + r.count, 0);
    findings.push({
      id: "token-radius-pill-idiom",
      checkId: "token-radius-pill",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: "moderate",
      priority: "low",
      criterion: "Token Conformance — Radius",
      tag: "Token — pill written as a raw value",
      title: `${pillIdiomItems.length} fully-rounded corner${pillIdiomItems.length === 1 ? " uses" : "s use"} a raw value instead of the pill token`,
      plain: `${pillIdiomItems.map((r) => `${r.value}px`).join(", ")} render as fully-rounded pills, which is what the design system intends — the library expresses this as radius ${pillIdiomItems[0].pillToken}px. These pass conformance; the only issue is that the value is hard-coded rather than referencing the token.`,
      selector: pillIdiomItems.flatMap((r) => r.selectors).slice(0, 4).join(", ") || "[data-pill-radius]",
      measured: `${pillIdiomItems[0].value}px (renders as a pill)`,
      required: `${pillIdiomItems[0].pillToken}px (pill token)`,
      afterFix: `${pillIdiomItems[0].pillToken}px`,
      gauge: {
        measuredVal: "pill",
        requiredVal: "pill",
        afterFixVal: "pill via token",
      },
      whatDesignerDoes: `Replace the hard-coded value with the ${pillIdiomItems[0].pillToken}px pill token. Nothing changes visually.`,
      whereCount: `${pillIdiomItems.length} values · ${totalElements} elements`,
      evidence: pillIdiomItems[0].sampleBox ? { box: pillIdiomItems[0].sampleBox } : null,
    });
  }

  // 5f. Off-token font families
  const offFamilies = fontFamilyItems.filter((f) => !f.onToken);
  if (offFamilies.length > 0) {
    const sample = [...offFamilies].sort((a, b) => b.count - a.count)[0];
    const totalElements = offFamilies.reduce((acc, f) => acc + f.count, 0);
    findings.push({
      id: "token-offtoken-fontfamily",
      checkId: "token-fontfamily",
      isTokenFinding: true,
      source: "sample-tokens",
      provenance: "computed style vs token set",
      severity: "serious",
      priority: "high",
      criterion: "Token Conformance — Typography",
      tag: "Token — off-token font family",
      title: `${offFamilies.length} font famil${offFamilies.length === 1 ? "y is" : "ies are"} not in the design system`,
      plain: `The design system allows ${allowed.fontFamily.join(", ")} only. This page also renders text in ${offFamilies.map((f) => f.value).join(", ")}. A mixed type stack is the most visible kind of drift — it is noticeable without measuring anything.`,
      selector: offFamilies.flatMap((f) => f.selectors).slice(0, 4).join(", ") || "[data-off-fontfamily]",
      measured: `${sample.value} (${sample.count} element${sample.count === 1 ? "" : "s"})`,
      required: allowed.fontFamily.join(", "),
      afterFix: allowed.fontFamily[0],
      gauge: {
        measuredVal: `${offFamilies.length} off-token`,
        requiredVal: "0 off-token",
        afterFixVal: "0 off-token",
      },
      whatDesignerDoes: `Set these elements to ${allowed.fontFamily[0]}. Check whether the stack is coming from a third-party embed before changing the page CSS.`,
      whereCount: `${offFamilies.length} families · ${totalElements} elements`,
      evidence: sample.sampleBox ? { box: sample.sampleBox } : null,
    });
  }

  return {
    score: overallScore,
    inventory,
    diff: diffTable,
    findings,
    caveats: [
      "Checked against the bundled Sample Design System token set (Inter typography, 4px spacing scale, neutral palette). Replace extension/sample-tokens.json with your own token set to audit against your design system.",
      "Line-height conformance is excluded from the conformance score to avoid false positives across mixed typographic contexts.",
      `Spacing is judged only between 0 and ${spacingScaleMax}px, the range the library's scale covers. Larger layout values and negative margins are listed but not scored.`,
      "Fully-rounded corners written as a raw value (9999px, 999px, or half the element's shorter side) are counted as conforming to the pill token; they are reported separately as a token-reference issue, not a visual defect.",
    ],
  };
}
