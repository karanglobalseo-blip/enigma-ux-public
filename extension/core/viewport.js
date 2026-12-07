import { acquire, release, send, isAttached } from "./cdp-session.js";

/**
 * Apply a consistent emulated viewport to a tab for DOM and screenshot analysis.
 * Chrome's debugger API is used because changing the extension window size does
 * not reliably trigger responsive breakpoints in the target tab.
 */

export const VIEWPORT_PRESETS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 1, mobile: true },
};

export function resolveViewport(settings = {}) {
  if (settings.viewportMode === "custom") {
    return {
      width: clampDimension(settings.viewportWidth, 320, 3840, 1280),
      height: clampDimension(settings.viewportHeight, 480, 2160, 800),
      deviceScaleFactor: 1,
      mobile: false,
    };
  }
  return VIEWPORT_PRESETS[settings.viewportMode] || VIEWPORT_PRESETS.desktop;
}

export async function applyViewport(tabId, settings) {
  const viewport = resolveViewport(settings);
  await acquire(tabId);
  const metrics = await send(tabId, "Emulation.setDeviceMetricsOverride", viewport);
  if (!metrics.ok) {
    await release(tabId);
    throw new Error(`setDeviceMetricsOverride failed: ${metrics.error}`);
  }
  if (viewport.mobile) {
    // Touch emulation is a nicety — do not fail the audit if it is refused.
    await send(tabId, "Emulation.setTouchEmulationEnabled", {
      enabled: true,
      maxTouchPoints: 5,
    });
  }
  return viewport;
}

export async function clearViewport(tabId) {
  // Never throws. The emulated viewport is a convenience; failing to undo it
  // must not abort an audit that has already produced its findings.
  if (isAttached(tabId)) {
    await send(tabId, "Emulation.clearDeviceMetricsOverride");
    await send(tabId, "Emulation.setTouchEmulationEnabled", { enabled: false });
  }
  await release(tabId);
}

function clampDimension(value, min, max, fallback) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number)
    ? Math.min(max, Math.max(min, number))
    : fallback;
}
