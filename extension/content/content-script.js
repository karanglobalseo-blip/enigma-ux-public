/**
 * enigmaux — Content Script
 *
 * Injected into the active page to extract DOM data for UX analysis.
 * Runs in the page context and communicates with the Service Worker via messages.
 *
 * Collected data:
 * - Meta tags (title, description, lang, viewport, OG)
 * - DOM structure (headings, landmarks, forms)
 * - Navigation (menus, breadcrumbs, footer links, skip links)
 * - Content (text, images, CTAs, links)
 * - Accessibility (ARIA, tab order, color contrast, focus indicators)
 * - Performance metrics (DOM size, resource counts)
 */

// Prevent multiple injections
if (window.__enigmaux_injected__) {
  // Already injected — just listen for new messages
} else {
  window.__enigmaux_injected__ = true;

  // ─── Message Listener ──────────────────────────────────────────────────────

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "EXTRACT_DOM") {
      try {
        const data = extractPageData();
        sendResponse(data);
      } catch (err) {
        sendResponse({ error: err.message });
      }
      return false; // synchronous response
    }

    if (message.type === "RUN_AXE_AUDIT") {
      runAxeAudit(message.options || {})
        .then((result) => {
          sendResponse(result);
        })
        .catch((err) => {
          sendResponse({ error: err.message });
        });
      return true; // async response
    }

    if (message.type === "COLLECT_EVIDENCE") {
      try {
        const evidence = collectEvidence();
        sendResponse(evidence);
      } catch (err) {
        sendResponse({ error: err.message });
      }
      return false; // synchronous response
    }

    if (message.type === "EXTRACT_TOKENS") {
      try {
        const tokens = extractTokens();
        sendResponse(tokens);
      } catch (err) {
        sendResponse({ error: err.message });
      }
      return false; // synchronous response
    }

    return false;
  });
}

// ─── Shared DOM Helpers ──────────────────────────────────────────────────────

const isElementVisible = (el) => {
  try {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  } catch {
    return false;
  }
};

const getElementBox = (el) => {
  const r = el.getBoundingClientRect();
  const scrollY = window.scrollY || window.pageYOffset || 0;
  return {
    x: Math.round(r.x),
    y: Math.round(r.y + scrollY),
    w: Math.round(r.width),
    h: Math.round(r.height),
  };
};

const selectorFor = (el) => {
  if (!el || el.nodeType !== 1) return "";
  if (el.id) {
    try { return `#${CSS.escape(el.id)}`; } catch { return `#${el.id}`; }
  }
  const parts = [];
  let n = el;
  while (n && n.nodeType === 1 && parts.length < 4) {
    let p = n.tagName.toLowerCase();
    if (n.classList && n.classList.length) {
      try {
        p += "." + [...n.classList].slice(0, 2).map((c) => CSS.escape(c)).join(".");
      } catch {
        p += "." + [...n.classList].slice(0, 2).join(".");
      }
    }
    const sibs = n.parentElement ? [...n.parentElement.children].filter((c) => c.tagName === n.tagName) : [];
    if (sibs.length > 1) {
      p += `:nth-of-type(${sibs.indexOf(n) + 1})`;
    }
    parts.unshift(p);
    if (n.id) {
      try { parts[0] = `#${CSS.escape(n.id)}`; } catch { parts[0] = `#${n.id}`; }
      break;
    }
    n = n.parentElement;
  }
  return parts.join(" > ");
};

// ─── Token Extraction (§4.2) ─────────────────────────────────────────────────

function extractTokens() {
  const colors = [];
  const fontSizes = [];
  const spacing = [];
  const radii = [];
  const fontFamilies = [];
  const lineHeights = [];

  const allVisible = [...document.querySelectorAll("*")].filter(isElementVisible).slice(0, 1000);

  for (const el of allVisible) {
    const s = getComputedStyle(el);
    const sel = selectorFor(el);
    const box = getElementBox(el);

    if (s.color) colors.push({ value: s.color, selector: sel, box });
    if (s.backgroundColor) colors.push({ value: s.backgroundColor, selector: sel, box });
    if (s.borderColor) colors.push({ value: s.borderColor, selector: sel, box });

    if (s.fontSize) fontSizes.push({ value: s.fontSize, selector: sel, box });
    if (s.fontFamily) fontFamilies.push({ value: s.fontFamily, selector: sel, box });
    if (s.lineHeight) lineHeights.push({ value: s.lineHeight, selector: sel, box });

    // Margin & Padding
    for (const p of [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft]) {
      if (p) spacing.push({ value: p, selector: sel, box });
    }
    for (const m of [s.marginTop, s.marginRight, s.marginBottom, s.marginLeft]) {
      if (m) spacing.push({ value: m, selector: sel, box });
    }

    // Border Radius
    for (const rad of [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius]) {
      if (rad) radii.push({ value: rad, selector: sel, box });
    }
  }

  return {
    colors,
    fontSizes,
    spacing,
    radii,
    fontFamilies,
    lineHeights,
  };
}

// ─── Compact Evidence Collector (<4k tokens) ────────────────────────────────

function collectEvidence() {
  const vis = isElementVisible;
  const txt = (el) => (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 160);
  const box = getElementBox;

  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(vis).slice(0, 60).map((h) => {
    const s = getComputedStyle(h);
    return {
      level: parseInt(h.tagName[1], 10) || 1,
      text: txt(h),
      selector: selectorFor(h),
      box: box(h),
      style: { size: s.fontSize, weight: s.fontWeight, color: s.color }
    };
  });

  const interactive = [...document.querySelectorAll('a[href],button,[role="button"],input,select,textarea,summary')]
    .filter(vis).slice(0, 80).map(el => {
      const s = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        type: el.type || null,
        label: txt(el) || el.getAttribute('aria-label') || el.getAttribute('title') || '',
        selector: selectorFor(el),
        box: box(el),
        style: {
          bg: s.backgroundColor,
          color: s.color,
          size: s.fontSize,
          weight: s.fontWeight,
          border: s.borderWidth,
          radius: s.borderRadius,
          padding: s.padding
        },
        focusVisible: !(s.outlineStyle === 'none' && s.boxShadow === 'none'),
        disabled: !!el.disabled,
        aboveFold: box(el).y < (window.innerHeight || 900)
      };
    });

  const forms = [...document.querySelectorAll('form')].slice(0, 10).map(f => ({
    selector: selectorFor(f),
    action: f.getAttribute('action') || '',
    method: f.method || 'get',
    fields: [...f.querySelectorAll('input,select,textarea')].slice(0, 40).map(i => ({
      name: i.name || i.id || '',
      type: i.type || i.tagName.toLowerCase(),
      required: !!i.required,
      pattern: i.pattern || null,
      min: i.min || null,
      max: i.max || null,
      maxLength: i.maxLength > 0 ? i.maxLength : null,
      hasLabel: !!(i.labels?.length || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby')),
      value: i.type === 'password' ? '[redacted]' : String(i.value || '').slice(0, 40),
      selector: selectorFor(i)
    }))
  }));

  const sections = [...document.querySelectorAll('section,article,[role="region"]')].filter(vis).length;
  const mainEl = document.querySelector('main') || document.body;
  const bodyText = (mainEl ? mainEl.innerText || mainEl.textContent || '' : '').replace(/\s+/g, ' ').slice(0, 6000);

  const overlays = [...document.querySelectorAll('[role="dialog"],dialog,.modal,[aria-modal="true"]')].map(el => ({
    selector: selectorFor(el),
    visible: vis(el),
    dismissible: !!el.querySelector('[aria-label*="close" i],.close,[data-dismiss]')
  }));

  const media = [...document.querySelectorAll('video,audio')].map(el => ({
    selector: selectorFor(el),
    autoplay: !!el.autoplay,
    controls: !!el.controls,
    loop: !!el.loop,
    muted: !!el.muted
  }));

  const errorRegions = [...document.querySelectorAll('[role="alert"],[aria-live],.error,.invalid-feedback')]
    .slice(0, 20).map(el => ({
      selector: selectorFor(el),
      text: txt(el),
      live: el.getAttribute('aria-live') || null
    }));

  const nav = [...document.querySelectorAll('nav')].slice(0, 5).map(n => ({
    selector: selectorFor(n),
    items: [...n.querySelectorAll('a')].slice(0, 25).map(a => txt(a)).filter(Boolean)
  }));

  const breadcrumbs = !!document.querySelector('[aria-label*="breadcrumb" i],.breadcrumb,[itemtype*="BreadcrumbList"]');

  const asyncRegions = [...document.querySelectorAll('[data-loading],[aria-busy],.skeleton,.shimmer,[class*="placeholder"]')]
    .slice(0, 20).map(el => ({
      selector: selectorFor(el),
      busy: el.getAttribute('aria-busy')
    }));

  let prefersReducedMotion = false;
  let prefersDark = false;
  try {
    prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {}

  return {
    url: location.href,
    title: document.title,
    viewport: { w: window.innerWidth, h: window.innerHeight },
    counts: {
      elements: document.querySelectorAll('*').length,
      headings: headings.length,
      interactive: interactive.length,
      forms: forms.length,
      sections
    },
    headings,
    interactive,
    forms,
    bodyText,
    overlays,
    media,
    errorRegions,
    nav,
    breadcrumbs,
    asyncRegions,
    mediaQueries: {
      reducedMotion: prefersReducedMotion,
      dark: prefersDark
    }
  };
}

// ─── Main Extraction ─────────────────────────────────────────────────────────

function extractPageData() {
  const digest = collectEvidence();
  const tokens = extractTokens();
  return {
    meta: extractMeta(),
    structure: extractStructure(),
    navigation: extractNavigation(),
    content: extractContent(),
    accessibility: extractAccessibility(),
    performance: extractPerformance(),
    tokens,
    digest,
    ...digest
  };
}

// ─── Meta Information ────────────────────────────────────────────────────────

function extractMeta() {
  const getMeta = (name) => {
    const el = document.querySelector(
      `meta[name="${name}"], meta[property="${name}"]`,
    );
    return el?.getAttribute("content") || null;
  };

  return {
    title: document.title || null,
    description: getMeta("description"),
    lang: document.documentElement.lang || null,
    viewport: getMeta("viewport"),
    charset: document.characterSet || null,
    ogTags: {
      title: getMeta("og:title"),
      description: getMeta("og:description"),
      image: getMeta("og:image"),
      type: getMeta("og:type"),
      url: getMeta("og:url"),
    },
    canonical: document.querySelector('link[rel="canonical"]')?.href || null,
    favicon:
      document.querySelector('link[rel="icon"], link[rel="shortcut icon"]')
        ?.href || null,
  };
}

// ─── DOM Structure ───────────────────────────────────────────────────────────

function extractStructure() {
  // Headings
  const headings = [];
  document.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h, index) => {
    headings.push({
      level: parseInt(h.tagName[1]),
      text: h.textContent.trim().substring(0, 200),
      selector: getUniqueSelector(h),
      order: index,
    });
  });

  // ARIA landmarks
  const landmarks = [];
  const landmarkRoles = [
    "banner",
    "navigation",
    "main",
    "complementary",
    "contentinfo",
    "search",
    "form",
    "region",
  ];

  // Check role attributes
  landmarkRoles.forEach((role) => {
    document.querySelectorAll(`[role="${role}"]`).forEach((el) => {
      landmarks.push({
        role,
        label:
          el.getAttribute("aria-label") ||
          el.getAttribute("aria-labelledby") ||
          null,
        tag: el.tagName.toLowerCase(),
      });
    });
  });

  // Check semantic HTML elements that are implicit landmarks
  const semanticLandmarks = {
    header: "banner",
    nav: "navigation",
    main: "main",
    aside: "complementary",
    footer: "contentinfo",
  };

  Object.entries(semanticLandmarks).forEach(([tag, role]) => {
    document.querySelectorAll(tag).forEach((el) => {
      if (!el.getAttribute("role")) {
        landmarks.push({
          role,
          label: el.getAttribute("aria-label") || null,
          tag,
        });
      }
    });
  });

  // Forms
  //
  // Note: `forms` describes <form> elements, but form CONTROLS are collected
  // independently below. A page can have zero <form> tags and still have
  // inputs that owe a label — interactive widgets and calculators often do this, and
  // walking only <form> is why three unlabelled inputs were reported as
  // "n/a — no forms".
  const describeField = (field) => {
    const label = findLabelForField(field);
    return {
      selector: describeElement(field),
      tag: field.tagName.toLowerCase(),
      type: field.type || field.tagName.toLowerCase(),
      name: field.name || null,
      label,
      labelled: Boolean(label),
      // Tracked separately so the report can say "has a placeholder but no
      // label" — a distinct and very common failure mode.
      placeholder: field.placeholder || null,
      placeholderOnly: Boolean(!label && field.placeholder),
      inForm: Boolean(field.closest("form")),
      visible: isElementVisible(field),
      required:
        field.required || field.getAttribute("aria-required") === "true",
      hasValidation:
        field.pattern ||
        field.minLength > 0 ||
        field.maxLength < Infinity ||
        field.min ||
        field.max,
      ariaDescribedBy: field.getAttribute("aria-describedby") || null,
    };
  };

  const forms = [];
  document.querySelectorAll("form").forEach((form) => {
    const fields = [...form.querySelectorAll("input, select, textarea")].map(
      describeField,
    );
    forms.push({
      action: form.action || null,
      method: form.method || "get",
      fields,
      hasSubmitButton: !!form.querySelector(
        '[type="submit"], button:not([type="button"])',
      ),
      hasErrorDisplay: !!form.querySelector(
        '[role="alert"], .error, .invalid, .form-error',
      ),
    });
  });

  // Every form control on the page, inside a <form> or not. This is the list
  // the label check must use.
  const EXCLUDED_TYPES = new Set(["hidden", "submit", "button", "reset", "image"]);
  const formControls = [...document.querySelectorAll("input, select, textarea")]
    .map(describeField)
    .filter((f) => !EXCLUDED_TYPES.has(f.type) && f.visible);

  return {
    headings,
    landmarks,
    forms,
    formControls,
    formControlCount: formControls.length,
    unlabelledControlCount: formControls.filter((f) => !f.labelled).length,
    standaloneControlCount: formControls.filter((f) => !f.inForm).length,
  };
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function extractNavigation() {
  // Main navigation
  const navs = document.querySelectorAll('nav, [role="navigation"]');
  const mainMenu = { items: [], depth: 0 };

  if (navs.length > 0) {
    const primaryNav = navs[0]; // assume first nav is primary
    const { items, maxDepth } = extractMenuItems(primaryNav);
    mainMenu.items = items;
    mainMenu.depth = maxDepth;
  }

  // Breadcrumbs
  const breadcrumb = !!(
    document.querySelector('[aria-label*="breadcrumb" i]') ||
    document.querySelector('[role="navigation"][aria-label*="breadcrumb" i]') ||
    document.querySelector(
      '.breadcrumb, .breadcrumbs, [class*="breadcrumb"]',
    ) ||
    document.querySelector('ol[itemtype*="BreadcrumbList"]')
  );

  // Footer links
  const footer = document.querySelector('footer, [role="contentinfo"]');
  const footerLinks = [];
  if (footer) {
    footer.querySelectorAll("a[href]").forEach((a) => {
      footerLinks.push({
        text: a.textContent.trim().substring(0, 100),
        href: a.href,
      });
    });
  }

  // Skip navigation
  const skipLinks = !!document.querySelector(
    'a[href="#main"], a[href="#content"], a.skip-link, a.skip-nav, [class*="skip"]',
  );

  // Search functionality
  const hasSearch = !!(
    document.querySelector('[role="search"]') ||
    document.querySelector('input[type="search"]') ||
    document.querySelector(
      'input[name*="search" i], input[name*="query" i], input[name="q"]',
    )
  );

  return {
    navCount: navs.length,
    mainMenu,
    breadcrumb,
    footerLinks: footerLinks.slice(0, 30), // limit
    skipLinks,
    hasSearch,
  };
}

// ─── Content ─────────────────────────────────────────────────────────────────

function extractContent() {
  // Text content length
  const bodyText = document.body?.innerText || "";
  const textLength = bodyText.length;
  const wordCount = bodyText.split(/\s+/).filter(Boolean).length;

  // Images
  const images = [];
  document.querySelectorAll("img").forEach((img) => {
    images.push({
      src: img.src?.substring(0, 200) || null,
      alt: img.alt || null,
      hasAlt: img.hasAttribute("alt"),
      isDecorative:
        img.getAttribute("role") === "presentation" || img.alt === "",
      width: img.naturalWidth || img.width || null,
      height: img.naturalHeight || img.height || null,
    });
  });

  // CTAs (buttons and prominent links)
  const ctas = [];
  document
    .querySelectorAll(
      'button, [role="button"], a.btn, a.button, a[class*="cta"], input[type="submit"]',
    )
    .forEach((el) => {
      ctas.push({
        text: el.textContent.trim().substring(0, 100),
        selector: getUniqueSelector(el),
        type: el.tagName.toLowerCase(),
        tag: el.tagName.toLowerCase(),
        isDisabled: el.disabled || el.getAttribute("aria-disabled") === "true",
        hasIcon: !!el.querySelector('svg, img, i, [class*="icon"]'),
      });
    });

  // Links
  const allLinks = document.querySelectorAll("a[href]");
  let internalLinks = 0;
  let externalLinks = 0;
  const currentHost = window.location.hostname;

  allLinks.forEach((link) => {
    try {
      const url = new URL(link.href);
      if (url.hostname === currentHost) {
        internalLinks++;
      } else {
        externalLinks++;
      }
    } catch {
      internalLinks++;
    }
  });

  return {
    textLength,
    wordCount,
    images: images.slice(0, 50), // limit
    imageCount: images.length,
    imagesWithoutAlt: images.filter((i) => !i.hasAlt).length,
    ctas: ctas.slice(0, 20),
    internalLinks,
    externalLinks,
    totalLinks: allLinks.length,
  };
}

// ─── Accessibility ───────────────────────────────────────────────────────────

function extractAccessibility() {
  // ARIA roles
  const ariaRoles = [];
  document.querySelectorAll("[role]").forEach((el) => {
    const role = el.getAttribute("role");
    if (!ariaRoles.includes(role)) {
      ariaRoles.push(role);
    }
  });

  // Tab order issues
  const tabOrderIssues = [];
  document.querySelectorAll("[tabindex]").forEach((el) => {
    const tabindex = parseInt(el.getAttribute("tabindex"));
    if (tabindex > 0) {
      tabOrderIssues.push({
        element: describeElement(el),
        tabindex,
        issue: "Positive tabindex disrupts natural tab order",
      });
    }
  });

  // Color contrast sampling (check key text elements)
  const contrastResults = sampleColorContrast();

  // Focus indicators
  const focusIndicators = checkFocusIndicators();

  // Interactive elements without accessible names.
  // Only visible controls count — a hidden input owes no name, and counting
  // them inflates the denominator.
  const SKIP_TYPES = new Set(["hidden"]);
  const interactives = [
    ...document.querySelectorAll(
      'button, a[href], input, select, textarea, summary,' +
        ' [role="button"], [role="link"], [role="checkbox"], [role="radio"],' +
        ' [role="tab"], [role="menuitem"], [role="switch"], [role="combobox"]',
    ),
  ].filter((el) => !SKIP_TYPES.has(el.type) && isElementVisible(el));

  const unlabeledInteractives = [];
  for (const el of interactives) {
    if (el.getAttribute("aria-hidden") === "true") continue;
    if (!getAccessibleName(el)) {
      unlabeledInteractives.push({
        element: describeElement(el),
        tag: el.tagName.toLowerCase(),
        type: el.type || null,
        role: el.getAttribute("role") || null,
        // Surfaces the "it looked named because it had a placeholder" case.
        hasPlaceholder: Boolean(el.placeholder),
        hasValue: Boolean(el.value),
      });
    }
  }

  // Language attribute
  const hasLangAttr = !!document.documentElement.lang;

  return {
    ariaRoles,
    tabOrderIssues: tabOrderIssues.slice(0, 10),
    // Full sweep object: { checked, passed, failed, passRate, failingPairs, ... }
    contrast: contrastResults,
    focusIndicators,
    unlabeledInteractives: unlabeledInteractives.slice(0, 40),
    unlabeledInteractiveCount: unlabeledInteractives.length,
    totalInteractiveElements: interactives.length,
    hasLangAttr,
    hasSkipNav: !!document.querySelector(
      'a[href="#main"], a[href="#content"], .skip-link,' +
        ' a[href^="#"][class*="skip"], a[href^="#"][class*="jump"]',
    ),
  };
}

// ─── Performance ─────────────────────────────────────────────────────────────

function extractPerformance() {
  return {
    domSize: document.querySelectorAll("*").length,
    htmlSize: document.documentElement.outerHTML.length,
    imageCount: document.querySelectorAll("img").length,
    scriptCount: document.querySelectorAll("script").length,
    styleSheetCount: document.styleSheets.length,
    iframeCount: document.querySelectorAll("iframe").length,
    hasViewportMeta: !!document.querySelector('meta[name="viewport"]'),
    loadingState: {
      hasLoadingIndicators: !!(
        document.querySelector('[class*="loading"]') ||
        document.querySelector('[class*="spinner"]') ||
        document.querySelector('[aria-busy="true"]') ||
        document.querySelector('[role="progressbar"]')
      ),
      hasProgressBars: !!document.querySelector(
        'progress, [role="progressbar"]',
      ),
      hasSkeletons: !!document.querySelector('[class*="skeleton"]'),
    },
  };
}

// ─── Helper Functions ────────────────────────────────────────────────────────

function findLabelForField(field) {
  // Check for explicit label via for/id
  if (field.id) {
    const label = document.querySelector(`label[for="${field.id}"]`);
    if (label) return label.textContent.trim().substring(0, 100);
  }

  // Check for wrapping label
  const parentLabel = field.closest("label");
  if (parentLabel) return parentLabel.textContent.trim().substring(0, 100);

  // Check aria-label
  if (field.getAttribute("aria-label")) return field.getAttribute("aria-label");

  // Check aria-labelledby
  const labelledBy = field.getAttribute("aria-labelledby");
  if (labelledBy) {
    const labelEl = document.getElementById(labelledBy);
    if (labelEl) return labelEl.textContent.trim().substring(0, 100);
  }

  return null;
}

function extractMenuItems(navElement, depth = 0) {
  let maxDepth = depth;
  const items = [];

  const links = navElement.querySelectorAll(
    ":scope > ul > li, :scope > ol > li, :scope > a, :scope > div > a",
  );

  links.forEach((item) => {
    const link = item.tagName === "A" ? item : item.querySelector("a");
    if (link) {
      const entry = {
        text: link.textContent.trim().substring(0, 100),
        href: link.href,
        depth,
      };

      // Check for submenus
      const submenu = item.querySelector('ul, ol, [role="menu"]');
      if (submenu) {
        const sub = extractMenuItems(submenu, depth + 1);
        entry.children = sub.items;
        maxDepth = Math.max(maxDepth, sub.maxDepth);
      }

      items.push(entry);
    }
  });

  return { items: items.slice(0, 30), maxDepth };
}

function describeElement(el) {
  return getUniqueSelector(el);
}

function getUniqueSelector(el) {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const parts = [];
  let current = el;
  while (
    current &&
    current.nodeType === Node.ELEMENT_NODE &&
    current !== document.body
  ) {
    let part = current.tagName.toLowerCase();
    const classes =
      typeof current.className === "string"
        ? current.className.trim().split(/\s+/).filter(Boolean).slice(0, 2)
        : [];
    if (classes.length)
      part += classes.map((name) => `.${CSS.escape(name)}`).join("");
    const siblings = current.parentElement
      ? [...current.parentElement.children].filter(
          (sibling) => sibling.tagName === current.tagName,
        )
      : [];
    if (siblings.length > 1)
      part += `:nth-of-type(${siblings.indexOf(current) + 1})`;
    parts.unshift(part);
    const candidate = parts.join(" > ");
    if (document.querySelectorAll(candidate).length === 1) return candidate;
    current = current.parentElement;
  }
  return parts.join(" > ");
}

/**
 * Accessible name per WCAG 4.1.2, in spec precedence order.
 *
 * Deliberately does NOT fall back to value or placeholder. Neither is an
 * accessible name: `value` is user data that changes as the user types, and
 * placeholder is explicitly disqualified (it disappears on input and is not
 * exposed as a name by assistive tech). Treating either as a name is what
 * made the loan-calculator inputs report "all named" when three of them
 * carry no name at all.
 */
function getAccessibleName(el) {
  // 1. aria-labelledby wins over everything, and takes an ID *list*.
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() || "")
      .filter(Boolean)
      .join(" ");
    if (text) return text;
  }

  // 2. aria-label
  const ariaLabel = el.getAttribute("aria-label");
  if (ariaLabel?.trim()) return ariaLabel.trim();

  // 3. Native <label> — for form controls only.
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) {
    const native = findLabelForField(el);
    if (native) return native;
    // An image button takes its name from alt.
    if (el.type === "image" && el.alt?.trim()) return el.alt.trim();
    // <input type=button|submit|reset> is the one case where value IS the name.
    if (/^(button|submit|reset)$/.test(el.type) && el.value?.trim()) {
      return el.value.trim();
    }
  } else {
    // 4. Text content — only for elements that take their name from content
    //    (buttons, links, headings). Not inputs, which have no text content.
    const text = el.textContent?.trim();
    if (text) return text;

    // 5. alt of a contained image (icon-only button or link)
    const img = el.querySelector("img[alt]");
    if (img?.alt?.trim()) return img.alt.trim();

    // 6. <title> of a contained inline SVG
    const svgTitle = el.querySelector("svg > title");
    if (svgTitle?.textContent?.trim()) return svgTitle.textContent.trim();
  }

  // 7. title attribute — last resort, and a poor one, but it is exposed.
  const title = el.getAttribute("title");
  if (title?.trim()) return title.trim();

  return null;
}

/**
 * Full contrast sweep (WCAG 1.4.3).
 *
 * Every visible element that paints its own text, not a 20-element sample.
 * On a 1,800-element page a 20-element sample is not a measurement — it
 * under-reported this page's failure rate by roughly 3x.
 *
 * Two correctness details beyond the sample size:
 *  - "Large text" is >=24px, or >=18.66px at weight >=700. The old >=18px
 *    threshold let 18-23px text off with 3.0:1 when it owes 4.5:1.
 *  - Only elements with their OWN text node are measured. A wrapper div
 *    inherits a colour it never paints, which double-counts descendants.
 */
function sampleColorContrast() {
  const results = [];
  const unresolved = [];

  const candidates = document.querySelectorAll(
    "p,h1,h2,h3,h4,h5,h6,span,a,button,label,li,td,th,dt,dd,figcaption," +
      "strong,em,b,i,small,div,legend,summary,option,cite,blockquote",
  );

  for (const el of candidates) {
    try {
      // Must paint its own text, not just contain children that do.
      const ownText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent.trim())
        .join("")
        .trim();
      if (!ownText) continue;
      if (!isElementVisible(el)) continue;

      const style = window.getComputedStyle(el);
      if (style.opacity === "0" || style.visibility === "hidden") continue;

      const fgRgb = parseColor(style.color);
      if (!fgRgb) continue;

      const bg = getEffectiveBackground(el, fgRgb);
      const fontSize = parseFloat(style.fontSize);
      const fontWeight = parseInt(style.fontWeight) || 400;

      // WCAG large text: >=18.66px bold, or >=24px at any weight.
      const isLargeText =
        fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const requiredRatio = isLargeText ? 3.0 : 4.5;

      if (!bg.confident || !bg.color) {
        unresolved.push({
          element: describeElement(el),
          foreground: style.color,
          reason: bg.color
            ? "semi-transparent background — not composited"
            : "background image could not be resolved",
          required: requiredRatio,
          needsManualCheck: true,
        });
        continue;
      }

      const bgRgb = parseColor(bg.color);
      if (!bgRgb) continue;

      const ratio = calculateContrastRatio(fgRgb, bgRgb);

      results.push({
        element: describeElement(el),
        text: ownText.slice(0, 60),
        foreground: style.color,
        background: bg.color,
        isGradient: Boolean(bg.stops),
        gradientStops: bg.stops || undefined,
        fontSize: Math.round(fontSize * 100) / 100,
        fontWeight,
        ratio: Math.round(ratio * 100) / 100,
        required: requiredRatio,
        passes: ratio >= requiredRatio,
        isLargeText,
      });
    } catch {
      // Skip elements that can't be analyzed
    }
  }

  const failures = results.filter((r) => !r.passes);

  // Group identical fg/bg/size combinations so the report can say
  // "#2563eb on #ffffff at 14px — 23 instances" instead of listing 23 rows.
  const pairMap = new Map();
  for (const f of failures) {
    const key = `${f.foreground}|${f.background}|${f.fontSize}`;
    if (!pairMap.has(key)) {
      pairMap.set(key, {
        foreground: f.foreground,
        background: f.background,
        fontSize: f.fontSize,
        ratio: f.ratio,
        required: f.required,
        isGradient: f.isGradient,
        instances: 0,
        example: f.text,
        selectors: [],
      });
    }
    const p = pairMap.get(key);
    p.instances++;
    if (p.selectors.length < 5) p.selectors.push(f.element);
  }

  const failingPairs = [...pairMap.values()].sort(
    (a, b) => b.instances - a.instances,
  );

  return {
    checked: results.length,
    passed: results.length - failures.length,
    failed: failures.length,
    passRate: results.length
      ? Math.round(((results.length - failures.length) / results.length) * 100)
      : 100,
    failingPairs,
    unresolved: unresolved.slice(0, 25),
    unresolvedCount: unresolved.length,
    // Bounded detail for the report; the counts above are the measurement.
    failures: failures.slice(0, 100),
  };
}

/**
 * Resolve the background a text element actually sits on.
 *
 * Walks the ancestor chain, but unlike a naive resolver it also reads
 * background-image gradients. Ignoring them is not a harmless omission: a
 * gradient button with no background-color falls through to white and
 * reports white-on-white at 1.0:1 — a catastrophic false positive on every
 * gradient CTA on the site.
 *
 * Returns { color, stops, confident }. For a gradient, `color` is the WORST
 * stop against the given foreground, because a pass must hold across the
 * whole sweep, not just where the resolver happened to sample.
 */
function getEffectiveBackground(el, fgRgb) {
  let current = el;
  while (current && current !== document.documentElement) {
    const style = window.getComputedStyle(current);

    // Gradient stops take precedence — they paint over background-color.
    const bgImage = style.backgroundImage;
    if (bgImage && bgImage !== "none") {
      const stops = bgImage.match(
        /rgba?\([^)]+\)|#[0-9a-f]{3,8}\b/gi,
      );
      if (stops?.length) {
        if (!fgRgb) return { color: stops[0], stops, confident: true };
        // Worst stop = lowest contrast against the text colour.
        let worst = stops[0];
        let worstRatio = Infinity;
        for (const s of stops) {
          const parsed = parseColor(s);
          if (!parsed) continue;
          const r = calculateContrastRatio(fgRgb, parsed);
          if (r < worstRatio) {
            worstRatio = r;
            worst = s;
          }
        }
        return { color: worst, stops, confident: true };
      }
      // A url() or unparseable gradient — we genuinely cannot resolve this.
      if (/url\(/i.test(bgImage)) {
        return { color: null, stops: null, confident: false };
      }
    }

    const bg = style.backgroundColor;
    if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
      const parsed = parseColor(bg);
      // A semi-transparent layer blends with whatever is beneath it; we do
      // not composite, so say so rather than report a wrong number.
      if (parsed && parsed.a !== undefined && parsed.a < 1) {
        return { color: bg, stops: null, confident: false };
      }
      return { color: bg, stops: null, confident: true };
    }
    current = current.parentElement;
  }
  return { color: "rgb(255, 255, 255)", stops: null, confident: true };
}

// Back-compat shim for any caller still expecting a bare colour string.
function getEffectiveBackgroundColor(el) {
  return getEffectiveBackground(el, null).color || "rgb(255, 255, 255)";
}

/**
 * Parse a CSS colour to { r, g, b, a }, or null if it cannot be parsed.
 *
 * Returns null rather than a default. The previous version returned black
 * on failure, which meant an unparseable colour silently produced a real
 * contrast number computed against a colour that was never on the page.
 * A wrong number is worse than no number — null lets the caller report
 * "needs manual check" instead.
 *
 * Handles rgb()/rgba() (comma or space separated, percentage or decimal
 * alpha) and #rgb / #rgba / #rrggbb / #rrggbbaa, which is what gradient
 * stops are usually written in.
 */
function parseColor(colorStr) {
  if (!colorStr || typeof colorStr !== "string") return null;
  const s = colorStr.trim().toLowerCase();

  if (s === "transparent") return { r: 0, g: 0, b: 0, a: 0 };

  // rgb(255, 103, 0) / rgba(255 103 0 / 50%) / rgba(255,103,0,.5)
  const rgb = s.match(
    /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/,
  );
  if (rgb) {
    let a = rgb[4] === undefined ? 1 : parseFloat(rgb[4]);
    if (rgb[5] === "%") a /= 100;
    return {
      r: Math.round(parseFloat(rgb[1])),
      g: Math.round(parseFloat(rgb[2])),
      b: Math.round(parseFloat(rgb[3])),
      a: Number.isFinite(a) ? a : 1,
    };
  }

  // #rgb, #rgba, #rrggbb, #rrggbbaa
  const hex = s.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) {
      h = h
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }

  return null;
}

function calculateContrastRatio(fg, bg) {
  const lum1 = relativeLuminance(fg);
  const lum2 = relativeLuminance(bg);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function relativeLuminance({ r, g, b }) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Focus indicators (WCAG 2.4.7).
 *
 * Reports two things the old boolean could not: how many focusable elements
 * actually lack an indicator, and WHICH CSS rules strip it. "none" is a
 * verdict nobody can act on; a selector list is a developer's work queue.
 *
 * Collects every rule that suppresses the outline rather than breaking on
 * the first, and distinguishes rules scoped to :focus (deliberate removal)
 * from blanket resets (usually an inherited reset).
 */
function checkFocusIndicators() {
  const suppressingRules = [];
  const focusScopedRules = [];
  const focusVisibleSelectors = [];
  let stylesheetsRead = 0;
  let stylesheetsBlocked = 0;

  const walk = (rules) => {
    for (const rule of rules || []) {
      // Recurse into @media / @supports / nested rules.
      // NOTE: in modern Chrome every CSSStyleRule exposes a cssRules list
      // (empty, for CSS nesting) and an empty CSSRuleList is truthy — so
      // testing `if (rule.cssRules)` and continuing skips EVERY style rule.
      // Check length, and never skip the rule's own declarations.
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules);
      if (!rule.selectorText || !rule.style) continue;

      // Remember rules that DEFINE a focus indicator, so an element with no
      // programmatically observable ring can still be reported honestly.
      if (/:focus/.test(rule.selectorText)) {
        const outlineSet =
          (rule.style.outlineStyle && rule.style.outlineStyle !== "none") ||
          parseFloat(rule.style.outlineWidth) > 0 ||
          (rule.style.outline && !/^(none|0)/.test(rule.style.outline.trim()));
        const shadowSet =
          rule.style.boxShadow && rule.style.boxShadow !== "none";
        if (outlineSet || shadowSet) focusVisibleSelectors.push(rule.selectorText);
      }

      const outline = rule.style.outline || rule.style.outlineStyle || "";
      const width = rule.style.outlineWidth || "";
      const removes =
        /^(none|0)/.test(outline.trim()) || /^0(px)?$/.test(width.trim());
      if (!removes) continue;

      // A rule that also sets a box-shadow is substituting, not removing.
      if (rule.style.boxShadow && rule.style.boxShadow !== "none") continue;

      const entry = { selector: rule.selectorText, css: rule.style.cssText };
      suppressingRules.push(entry);
      if (/:focus/.test(rule.selectorText)) focusScopedRules.push(entry);
    }
  };

  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules);
      stylesheetsRead++;
    } catch {
      stylesheetsBlocked++; // cross-origin
    }
  }

  // Measure the LIVE focused state.
  //
  // Reading getComputedStyle on an unfocused element tells you nothing: a
  // focus ring only exists while the element has focus, so an unfocused
  // measurement reports every element on every page as having no indicator.
  // Focus each element, compare against its own resting style, restore.
  const focusables = [
    ...document.querySelectorAll(
      'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]',
    ),
  ].filter(isElementVisible);

  const MAX_PROBE = 250;
  const probe = focusables.slice(0, MAX_PROBE);
  const previouslyFocused = document.activeElement;
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  const withoutIndicator = [];
  const unverified = [];

  const signature = (s) =>
    [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow].join("|");

  for (const el of probe) {
    try {
      const before = signature(window.getComputedStyle(el));
      el.focus({ preventScroll: true });
      const after = signature(window.getComputedStyle(el));
      const cs = window.getComputedStyle(el);

      const hasOutline =
        cs.outlineStyle && cs.outlineStyle !== "none" &&
        parseFloat(cs.outlineWidth) > 0;
      const hasShadow = cs.boxShadow && cs.boxShadow !== "none";
      const changedOnFocus = before !== after;

      if (hasOutline || hasShadow || changedOnFocus) continue; // indicator present

      // No observable change. Programmatic focus does not always match
      // :focus-visible, so if a :focus rule would style this element we say
      // so rather than calling it a failure we cannot prove.
      const coveredByFocusRule = focusVisibleSelectors.some((sel) => {
        try {
          return el.matches(sel.replace(/:focus(-visible|-within)?/g, ""));
        } catch {
          return false;
        }
      });

      if (coveredByFocusRule) unverified.push(describeElement(el));
      else withoutIndicator.push(describeElement(el));
    } catch {
      /* skip */
    }
  }

  // Restore the page as we found it.
  try {
    if (previouslyFocused && previouslyFocused.focus) {
      previouslyFocused.focus({ preventScroll: true });
    } else if (document.activeElement?.blur) {
      document.activeElement.blur();
    }
    window.scrollTo(scrollX, scrollY);
  } catch {
    /* ignore */
  }

  return {
    removesOutlines: suppressingRules.length > 0,
    totalFocusable: focusables.length,
    probed: probe.length,
    withoutIndicatorCount: withoutIndicator.length,
    withoutIndicator: withoutIndicator.slice(0, 40),
    unverifiedCount: unverified.length,
    unverified: unverified.slice(0, 20),
    suppressingRuleCount: suppressingRules.length,
    suppressingSelectors: suppressingRules.slice(0, 20).map((r) => r.selector),
    focusScopedSelectors: focusScopedRules.slice(0, 20).map((r) => r.selector),
    stylesheetsRead,
    stylesheetsBlocked,
    note:
      stylesheetsBlocked > 0
        ? `${stylesheetsBlocked} cross-origin stylesheet(s) could not be read — rule list may be incomplete`
        : null,
  };
}

// ─── axe-core WCAG Audit ─────────────────────────────────────────────────────

async function runAxeAudit(options = {}) {
  // Inject axe-core if not already loaded
  if (typeof window.axe === "undefined") {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = chrome.runtime.getURL("content/axe.min.js");
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error("Failed to load axe-core script"));
        (document.head || document.documentElement).appendChild(script);
      });
    } catch (injectErr) {
      // CSP may block script injection — try alternative approach
      console.warn(
        "[enigmaux] Direct axe injection failed, trying fetch fallback:",
        injectErr.message,
      );
      try {
        const response = await fetch(
          chrome.runtime.getURL("content/axe.min.js"),
        );
        const code = await response.text();
        const fn = new Function(code);
        fn();
      } catch (fetchErr) {
        throw new Error(
          "axe-core injection blocked by page CSP: " + fetchErr.message,
        );
      }
    }

    // Poll for axe availability (script may initialize async)
    let retries = 0;
    while (typeof window.axe === "undefined" && retries < 20) {
      await new Promise((r) => setTimeout(r, 50));
      retries++;
    }
  }

  if (typeof window.axe === "undefined") {
    throw new Error(
      "axe-core not available after injection (CSP may be blocking)",
    );
  }

  // Run axe audit
  const axeOptions = {
    runOnly: {
      type: "tag",
      values: options.tags || [
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
        "wcag22aa",
        "best-practice",
      ],
    },
    resultTypes: ["violations", "passes", "incomplete"],
  };

  const results = await window.axe.run(document, axeOptions);

  // Return structured results
  return {
    violations: (results.violations || []).map((v) => ({
      id: v.id,
      impact: v.impact, // critical, serious, moderate, minor
      description: v.description,
      help: v.help,
      helpUrl: v.helpUrl,
      tags: v.tags.filter((t) => t.startsWith("wcag")),
      nodes: v.nodes.slice(0, 10).map((n) => ({
        html: n.html?.substring(0, 200),
        target: n.target?.[0] || "",
        failureSummary: n.failureSummary?.substring(0, 300),
      })),
    })),
    passes: results.passes?.length || 0,
    incomplete: (results.incomplete || []).map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      help: v.help,
      nodes: v.nodes?.length || 0,
    })),
    timestamp: Date.now(),
    url: window.location.href,
  };
}
