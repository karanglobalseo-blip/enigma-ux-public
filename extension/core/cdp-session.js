/**
 * enigmaux — Shared Chrome DevTools Protocol session
 *
 * Chrome allows ONE debugger session per tab per extension. Before this
 * module, two callers attached and detached independently:
 *
 *   applyViewport()      attach → (stays attached for the whole audit)
 *   captureFullPageCDP() attach → throws "Another debugger is already
 *                        attached", its catch calls detach(), which tears
 *                        down the session applyViewport still needs
 *   clearViewport()      sendCommand → "Debugger is not attached to the
 *                        tab with id: N"  ← killed every audit
 *
 * The fix is a single owner with a reference count: the first acquire
 * attaches, the last release detaches, and nested users cannot pull the
 * session out from under each other.
 */

/** @type {Map<number, number>} tabId → outstanding references */
const refs = new Map();

/** Chrome tears the session down on its own in several cases — user clicks
 *  "Cancel" on the debugging banner, the tab navigates or closes, DevTools
 *  opens. Drop our count so the next acquire re-attaches instead of
 *  assuming a session that no longer exists. */
if (typeof chrome !== "undefined" && chrome.debugger?.onDetach) {
  chrome.debugger.onDetach.addListener((source) => {
    if (source?.tabId != null) refs.delete(source.tabId);
  });
}

export function isAttached(tabId) {
  return (refs.get(tabId) || 0) > 0;
}

/**
 * Attach if this is the first user; otherwise just take a reference.
 * Throws only if the underlying attach genuinely fails.
 */
export async function acquire(tabId) {
  if (!tabId || typeof chrome === "undefined" || !chrome.debugger) {
    throw new Error("chrome.debugger unavailable");
  }
  const n = refs.get(tabId) || 0;
  if (n === 0) {
    try {
      await chrome.debugger.attach({ tabId }, "1.3");
    } catch (err) {
      // Someone else (DevTools, another extension) may already hold it, or a
      // previous session leaked. If it is already attached we can still send
      // commands, so treat that as success rather than failing the audit.
      if (!/already attached/i.test(err?.message || "")) throw err;
    }
  }
  refs.set(tabId, n + 1);
}

/** Release one reference; detach only when the last one goes. */
export async function release(tabId) {
  const n = refs.get(tabId) || 0;
  if (n <= 1) {
    refs.delete(tabId);
    try {
      await chrome.debugger.detach({ tabId });
    } catch {
      /* already gone — nothing to do */
    }
  } else {
    refs.set(tabId, n - 1);
  }
}

/**
 * Send a CDP command. Returns { ok, result, error } instead of throwing, so
 * a failed emulation or screenshot command can never abort an audit whose
 * real work (the three deterministic modules) does not depend on it.
 */
export async function send(tabId, method, params = {}) {
  if (!isAttached(tabId)) {
    return { ok: false, error: `not attached (${method})` };
  }
  try {
    const result = await chrome.debugger.sendCommand({ tabId }, method, params);
    return { ok: true, result };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

/** Force-release every reference for a tab, e.g. when an audit aborts. */
export async function forceRelease(tabId) {
  refs.delete(tabId);
  try {
    await chrome.debugger.detach({ tabId });
  } catch {
    /* ignore */
  }
}
