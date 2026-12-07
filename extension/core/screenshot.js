/**
 * enigmaux — Screenshot Capture
 *
 * Captures full-page screenshot via Chrome API by scrolling through
 * the page in viewport-sized chunks and stitching them.
 *
 * v1.6: Full-page JPEG capture for multimodal AI vision analysis.
 */

import { acquire, release, send } from "./cdp-session.js";

/**
 * Capture the visible viewport of a tab as a JPEG data URL
 * @param {number} windowId - Window to capture
 * @returns {Promise<string>} Base64 JPEG data URL
 */
async function captureViewport(windowId) {
  return chrome.tabs.captureVisibleTab(windowId, {
    format: "jpeg",
    quality: 70,
  });
}

/**
 * Capture full page using Chrome DevTools Protocol (CDP) Page.captureScreenshot
 * with captureBeyondViewport: true as specified in ENIGMA-UX-V2-PLAN.md §6.1.
 *
 * @param {number} tabId
 * @returns {Promise<string|null>} Base64 JPEG data URL or null
 */
export async function captureFullPageCDP(tabId) {
  if (typeof chrome === "undefined" || !chrome.debugger || !tabId) return null;

  // Uses the shared refcounted session. Previously this attached and
  // detached on its own, which tore down the viewport emulation session
  // that applyViewport() still held — the next clearViewport() then failed
  // with "Debugger is not attached to the tab with id: N" and killed the
  // whole audit.
  try {
    await acquire(tabId);
  } catch {
    return null;
  }

  try {
    const enabled = await send(tabId, "Page.enable");
    if (!enabled.ok) return null;

    const metrics = await send(tabId, "Page.getLayoutMetrics");
    const contentSize =
      metrics.result?.contentSize || metrics.result?.cssContentSize;
    const clip = contentSize
      ? {
          x: 0,
          y: 0,
          width: Math.min(contentSize.width, 1440),
          height: contentSize.height,
          scale: 1,
        }
      : undefined;

    const shot = await send(tabId, "Page.captureScreenshot", {
      format: "jpeg",
      quality: 80,
      captureBeyondViewport: true,
      fromSurface: true,
      ...(clip ? { clip } : {}),
    });

    if (shot.ok && shot.result?.data) {
      return `data:image/jpeg;base64,${shot.result.data}`;
    }
    return null;
  } finally {
    // Release our reference only. If applyViewport still holds one, the
    // session stays alive for it.
    await release(tabId);
  }
}

/**
 * Capture full page by DevTools CDP or scrolling and stitching viewport captures.
 * Falls back to single viewport capture on any error.
 *
 * @param {number} tabId - Target tab ID
 * @returns {Promise<string|null>} Base64 JPEG data URL or null
 */
export async function captureScreenshot(tabId) {
  try {
    // 1. Try DevTools Protocol Page.captureScreenshot (§6.1)
    if (tabId && typeof chrome !== "undefined" && chrome.debugger) {
      try {
        const cdpShot = await captureFullPageCDP(tabId);
        if (cdpShot) return cdpShot;
      } catch (cdpErr) {
        console.warn("[enigmaux] CDP screenshot failed, falling back to scroll-and-stitch:", cdpErr);
      }
    }
    // Get the tab's window ID
    let windowId;
    if (tabId) {
      const tab = await chrome.tabs.get(tabId);
      windowId = tab.windowId;
    } else {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      windowId = tab?.windowId;
    }

    if (!windowId) {
      throw new Error("Could not determine window ID");
    }

    // Get page dimensions from content script
    let pageDims;
    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => ({
          scrollHeight: document.documentElement.scrollHeight,
          viewportHeight: window.innerHeight,
          viewportWidth: window.innerWidth,
          currentScroll: window.scrollY,
        }),
      });
      pageDims = result?.result;
    } catch {
      // Fallback: single viewport capture
      return captureViewport(windowId);
    }

    if (!pageDims || pageDims.scrollHeight <= pageDims.viewportHeight * 1.2) {
      // Page fits in viewport (or nearly) — single capture
      return captureViewport(windowId);
    }

    // Full page: scroll and capture chunks (max 3 to respect Chrome rate limit)
    const { scrollHeight, viewportHeight, viewportWidth, currentScroll } =
      pageDims;
    const maxCaptures = 3;
    const step = Math.max(
      viewportHeight,
      Math.ceil(scrollHeight / maxCaptures),
    );
    const positions = [];
    for (let y = 0; y < scrollHeight; y += step) {
      positions.push(y);
      if (positions.length >= maxCaptures) break;
    }

    const captures = [];
    for (const scrollY of positions) {
      // Scroll to position
      await chrome.scripting.executeScript({
        target: { tabId },
        func: (y) => window.scrollTo(0, y),
        args: [scrollY],
      });

      // Wait for render + respect captureVisibleTab rate limit (max 2/sec)
      await new Promise((r) => setTimeout(r, 600));

      // Capture viewport
      const dataUrl = await captureViewport(windowId);
      captures.push(dataUrl);
    }

    // Restore original scroll position
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (y) => window.scrollTo(0, y),
      args: [currentScroll],
    });

    if (captures.length <= 1) {
      return captures[0] || null;
    }

    // Stitch captures into a single image using OffscreenCanvas
    try {
      const stitched = await stitchCaptures(
        captures,
        viewportWidth,
        viewportHeight,
        scrollHeight,
      );
      return stitched;
    } catch (err) {
      console.warn("[enigmaux] Stitch failed, using first capture:", err);
      return captures[0];
    }
  } catch (err) {
    console.error("[enigmaux] Screenshot capture failed:", err);
    return null;
  }
}

/**
 * Stitch multiple viewport captures into one tall image
 */
async function stitchCaptures(dataUrls, width, viewportHeight, totalHeight) {
  // Load all images
  const blobs = await Promise.all(
    dataUrls.map(async (url) => {
      const res = await fetch(url);
      return res.blob();
    }),
  );
  const bitmaps = await Promise.all(blobs.map((b) => createImageBitmap(b)));

  // Calculate actual total height
  const actualHeight = Math.min(totalHeight, viewportHeight * bitmaps.length);

  // Create offscreen canvas
  const canvas = new OffscreenCanvas(width, actualHeight);
  const ctx = canvas.getContext("2d");

  // Draw each capture
  const step = actualHeight / bitmaps.length;
  bitmaps.forEach((bmp, i) => {
    ctx.drawImage(bmp, 0, Math.round(i * step), width, viewportHeight);
  });

  // Convert to JPEG blob and then to data URL
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.7 });
  const reader = new FileReader();
  return new Promise((resolve) => {
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

/**
 * Capture a viewport screenshot with numbered annotation markers at issue locations.
 * Requires overlay-manager.js to be injected in the tab for GET_ELEMENT_RECTS.
 *
 * @param {number} tabId - Target tab ID
 * @param {Array} issues - Array of { element, severity, description } objects
 * @returns {Promise<string|null>} Base64 JPEG data URL with annotations, or null
 */
export async function captureAnnotatedScreenshot(tabId, issues) {
  try {
    if (!issues || issues.length === 0) return null;

    // Get the tab's window ID
    let windowId;
    if (tabId) {
      const tab = await chrome.tabs.get(tabId);
      windowId = tab.windowId;
    } else {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      windowId = tab?.windowId;
      tabId = tab?.id;
    }
    if (!windowId || !tabId) return null;

    // Inject overlay manager for GET_ELEMENT_RECTS
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content/overlay-manager.js"],
    });

    // Get element bounding rects from the page
    const selectors = issues.map((i) => i.element).filter(Boolean);

    if (selectors.length === 0) return null;

    const rectsResponse = await new Promise((resolve) => {
      chrome.tabs.sendMessage(
        tabId,
        {
          type: "GET_ELEMENT_RECTS",
          selectors,
        },
        (response) => {
          resolve(response?.rects || []);
        },
      );
    });

    const foundRects = rectsResponse.filter((r) => r.found);
    if (foundRects.length === 0) return null;

    // Get viewport dimensions
    const [dimResult] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => ({
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollY: window.scrollY,
        dpr: window.devicePixelRatio || 1,
      }),
    });
    const dims = dimResult?.result;
    if (!dims) return null;

    // Capture current viewport
    const screenshotDataUrl = await captureViewport(windowId);
    if (!screenshotDataUrl) return null;

    // Draw annotations onto screenshot
    const res = await fetch(screenshotDataUrl);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);

    // Scale factor (DPR might affect coordinates)
    const scaleX = bitmap.width / dims.viewportWidth;
    const scaleY = bitmap.height / dims.viewportHeight;

    // Draw markers for each found element
    let markerIndex = 1;
    foundRects.forEach((rect) => {
      const issue = issues.find((i) => i.element === rect.selector);
      if (!issue) return;

      // Convert page coordinates to viewport-relative
      const x = (rect.x - window.scrollX) * scaleX;
      const y = (rect.y - dims.scrollY) * scaleY;
      const w = rect.width * scaleX;
      const h = rect.height * scaleY;

      // Only annotate visible elements
      if (y + h < 0 || y > bitmap.height || x + w < 0 || x > bitmap.width)
        return;

      // Severity colors
      const colors = {
        critical: "#ef4444",
        moderate: "#eab308",
        minor: "#22c55e",
      };
      const color = colors[issue.severity] || "#ef4444";

      // Draw rectangle border
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.strokeRect(x, y, w, h);

      // Draw semi-transparent fill
      ctx.fillStyle = color + "15";
      ctx.fillRect(x, y, w, h);

      // Draw numbered marker circle
      const markerRadius = 12;
      const markerX = x + w - markerRadius;
      const markerY = y - markerRadius;

      ctx.beginPath();
      ctx.arc(markerX, markerY, markerRadius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      // Marker number
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(markerIndex), markerX, markerY);

      markerIndex++;
    });

    // Convert annotated canvas to JPEG
    const annotatedBlob = await canvas.convertToBlob({
      type: "image/jpeg",
      quality: 0.8,
    });
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(annotatedBlob);
    });
  } catch (err) {
    console.error("[enigmaux] Annotated screenshot failed:", err);
    return null;
  }
}

/**
 * Crop an element region from a full-page screenshot and draw a severity-colored ring.
 * Keeps output under 400px wide, encoded as JPEG at 0.8 quality.
 *
 * @param {string} fullScreenshotDataUrl - Full screenshot JPEG data URL
 * @param {Object} box - { x, y, w, h } bounding rect in page coordinates
 * @param {string} severity - 'critical' | 'serious' | 'moderate' | 'minor'
 * @param {number} padding - Padding around element bounds in px (default 40)
 * @returns {Promise<string|null>} Data URL of cropped image with ring
 */
export async function cropFindingScreenshot(
  fullScreenshotDataUrl,
  box,
  severity = "moderate",
  padding = 40,
) {
  if (!fullScreenshotDataUrl || !box || !box.w || !box.h) return null;
  if (typeof OffscreenCanvas === "undefined") return null;

  try {
    const res = await fetch(fullScreenshotDataUrl);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    // Clamp crop rect to bitmap dimensions
    const rawX = Math.max(0, box.x - padding);
    const rawY = Math.max(0, box.y - padding);
    const rawRight = Math.min(bitmap.width, box.x + box.w + padding);
    const rawBottom = Math.min(bitmap.height, box.y + box.h + padding);
    const rawW = Math.max(1, rawRight - rawX);
    const rawH = Math.max(1, rawBottom - rawY);

    // Scale down if wider than 400px
    const maxW = 400;
    const scale = rawW > maxW ? maxW / rawW : 1;
    const outW = Math.round(rawW * scale);
    const outH = Math.round(rawH * scale);

    const canvas = new OffscreenCanvas(outW, outH);
    const ctx = canvas.getContext("2d");

    // Draw cropped region
    ctx.drawImage(bitmap, rawX, rawY, rawW, rawH, 0, 0, outW, outH);

    // Draw severity ring around element bounds
    const ringColors = {
      critical: "#d4332c",
      serious: "#e2711d",
      moderate: "#c9a227",
      minor: "#7a8396",
    };
    const ringColor = ringColors[severity] || "#c9a227";

    const relElX = (box.x - rawX) * scale;
    const relElY = (box.y - rawY) * scale;
    const relElW = box.w * scale;
    const relElH = box.h * scale;

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(relElX, relElY, relElW, relElH);

    const outBlob = await canvas.convertToBlob({
      type: "image/jpeg",
      quality: 0.8,
    });
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(outBlob);
    });
  } catch (err) {
    console.warn("[enigmaux] cropFindingScreenshot error:", err);
    return null;
  }
}
