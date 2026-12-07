/**
 * enigmaux — Scanner Component
 *
 * <enigmaux-scanner> — Main scanning control panel
 *
 * v2: deterministic modules only. The engine runs three measured modules
 * (WCAG 2.2 AA, design token conformance, Custom rule book) with no AI model,
 * no synthetic personas and no Nielsen heuristics. Nothing is configurable
 * except the viewport the page is measured at.
 */

import { LitElement, html, css } from "lit";
import "./enigmaux-score.js";

export class EnigmaUXScanner extends LitElement {
  static properties = {
    isAnalyzing: { type: Boolean },
    progress: { type: Object },
    pageInfo: { type: Object },
    viewportSettings: { type: Object },
    logEntries: { type: Array },
  };

  static styles = css`
    .modules-list {
      display: flex;
      flex-direction: column;
      gap: 1px;
      background: var(--sx-border, rgba(255, 255, 255, 0.06));
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
    }
    .module-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      background: var(--sx-bg-card, #1c1c1f);
    }
    .module-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .module-name {
      font-size: 12px;
      font-weight: 600;
      color: var(--sx-text-primary, #e8e8ea);
    }
    .module-desc {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
    }
    .module-standard {
      flex-shrink: 0;
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 3px 7px;
      border-radius: 10px;
      color: var(--sx-accent, #3b82f6);
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.1));
      border: 1px solid var(--sx-accent, #3b82f6);
    }
    .modules-note {
      margin: 8px 0 16px;
      font-size: 10px;
      line-height: 1.5;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    :host {
      display: block;
      padding: 16px;
    }

    /* ─── Page Info ──────────────────────────── */
    .page-info {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 20px;
    }

    .page-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--sx-text-primary, #ededf0);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 3px;
    }

    .page-url {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ─── Section Headers ────────────────────── */
    .section-header {
      font-size: 11px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
    }

    .settings-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 10px;
      padding: 14px;
    }

    .field-input,
    .field-select {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      background: var(--sx-bg-input, #141416);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font: inherit;
    }

    .kebab-btn {
      background: none;
      border: none;
      color: var(--sx-text-tertiary, #8a8a96);
      cursor: pointer;
      font-size: 16px;
      padding: 2px 6px;
      border-radius: 4px;
      transition: all 0.15s;
      line-height: 1;
      letter-spacing: 1px;
    }

    .kebab-btn:hover {
      background: var(--sx-bg-card-hover, rgba(255, 255, 255, 0.05));
      color: var(--sx-text-primary, #ededf0);
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      padding: 7px 10px;
      background: none;
      border: none;
      border-radius: 5px;
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.1s;
      text-align: left;
    }

    .dropdown-item:hover {
      background: var(--sx-bg-card-hover, rgba(255, 255, 255, 0.05));
      color: var(--sx-text-primary, #ededf0);
    }

    .dropdown-item.danger:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .pf-field {
      margin-bottom: 8px;
    }
    .pf-field:last-child {
      margin-bottom: 0;
    }

    .pf-label {
      display: block;
      font-size: 11px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
      margin-bottom: 3px;
    }

    .pf-hint {
      display: block;
      font-size: 10px;
      font-weight: 400;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-bottom: 4px;
    }

    .pf-input {
      width: 100%;
      padding: 6px 8px;
      background: var(--sx-bg-main, #121214);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      color: var(--sx-text-primary, #ededf0);
      font-size: 12px;
      font-family: inherit;
      box-sizing: border-box;
    }

    .pf-input:focus {
      outline: none;
      border-color: var(--sx-accent, #3b82f6);
    }

    .pf-row {
      display: flex;
      gap: 8px;
    }

    .pf-row > * {
      flex: 1;
    }

    .pf-checks {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 3px;
    }

    .pf-check-label {
      display: flex;
      align-items: center;
      gap: 3px;
      font-size: 11px;
      color: var(--sx-text-secondary, #b4b4bc);
      cursor: pointer;
    }

    .pf-actions {
      display: flex;
      gap: 6px;
      margin-top: 10px;
    }

    .pf-save {
      flex: 1;
      padding: 7px;
      background: var(--sx-accent, #3b82f6);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
    }

    .pf-cancel {
      padding: 7px 12px;
      background: none;
      color: var(--sx-text-tertiary, #8a8a96);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      font-family: inherit;
    }

    /* ─── Analyze Button ─────────────────────── */
    .analyze-btn {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 8px;
      background: var(--sx-accent, #3b82f6);
      color: white;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .analyze-btn:hover:not(:disabled) {
      background: var(--sx-accent-hover, #60a5fa);
    }

    .analyze-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .analyze-btn.analyzing {
      background: var(--sx-bg-tertiary, #202024);
      color: var(--sx-text-secondary, #b4b4bc);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
    }

    /* ─── Flow Analysis Button ──────────────── */
    .flow-btn {
      width: 100%;
      margin-top: 10px;
      padding: 10px 14px;
      background: var(--sx-bg-tertiary, #202024);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      color: var(--sx-text-secondary, #b4b4bc);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 150ms ease;
    }

    .flow-btn:hover {
      border-color: var(--sx-accent, #3b82f6);
      background: rgba(59, 130, 246, 0.06);
      color: var(--sx-text-primary, #ededf0);
    }

    .flow-desc {
      font-size: 10px;
      font-weight: 400;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Progress Display ───────────────────── */
    .progress-container {
      margin-top: 16px;
    }

    .progress-bar-wrapper {
      width: 100%;
      height: 3px;
      background: var(--sx-bg-tertiary, #202024);
      border-radius: 2px;
      overflow: hidden;
      margin-bottom: 10px;
    }

    .progress-bar-fill {
      height: 100%;
      background: var(--sx-accent, #3b82f6);
      border-radius: 2px;
      transition: width 400ms ease;
    }

    .cancel-btn {
      width: 100%;
      margin-top: 10px;
      padding: 7px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 11px;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .cancel-btn:hover {
      color: var(--sx-error, #ef4444);
      border-color: rgba(239, 68, 68, 0.3);
    }

    /* ─── Offline Notice ─────────────────────── */

    /* ─── Version Banner ───────────────────── */

    .page-warning {
      font-size: 12px;
      color: var(--sx-text-tertiary, #8a8a96);
      text-align: center;
      padding: 8px;
      font-style: italic;
    }

    /* ─── Terminal Log ─────────────────────── */
    .terminal {
      margin-top: 12px;
      background: #0a0a0c;
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 8px;
      overflow: hidden;
    }

    .terminal-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .terminal-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .terminal-dot.red {
      background: #ff5f57;
    }
    .terminal-dot.yellow {
      background: #febc2e;
    }
    .terminal-dot.green {
      background: #28c840;
    }

    .terminal-title {
      flex: 1;
      text-align: center;
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-family: "SF Mono", Monaco, monospace;
    }

    .terminal-body {
      padding: 8px 10px;
      max-height: 140px;
      overflow-y: auto;
      font-family: "SF Mono", Monaco, "Fira Code", monospace;
      font-size: 10px;
      line-height: 1.7;
    }

    .terminal-body::-webkit-scrollbar {
      width: 3px;
    }
    .terminal-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .terminal-body::-webkit-scrollbar-thumb {
      background: #1a1a1e;
      border-radius: 3px;
    }

    .log-line {
      display: flex;
      gap: 6px;
      white-space: nowrap;
    }

    .log-time {
      color: #555;
      flex-shrink: 0;
    }

    .log-prefix {
      color: var(--sx-accent, #3b82f6);
      flex-shrink: 0;
    }

    .log-msg {
      color: #8b8b8b;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .log-msg.success {
      color: var(--sx-success, #22c55e);
    }
    .log-msg.active {
      color: var(--sx-text-primary, #ededf0);
    }
  `;

  constructor() {
    super();
    this.isAnalyzing = false;
    this.progress = null;
    this.pageInfo = null;
    this.viewportSettings = {
      viewportMode: "desktop",
      viewportWidth: 1280,
      viewportHeight: 800,
    };
    this.logEntries = [];

    this._fetchPageInfo();
    this._loadSettings();
    chrome.tabs?.onActivated?.addListener(() => this._fetchPageInfo());
    chrome.tabs?.onUpdated?.addListener((_, info) => {
      if (info.status === "complete") this._fetchPageInfo();
    });
  }

  /** The three deterministic modules the v2 engine runs, in order. */
  get _modules() {
    return [
      {
        name: "Accessibility",
        desc: "Contrast, labels, focus, landmarks, headings",
        standard: "WCAG 2.2 AA",
      },
      {
        name: "Token Conformance",
        desc: "Colour, type, spacing and radius against the library",
        standard: "Design System",
      },
      {
        name: "Rule Book",
        desc: "20 layout, state and interaction rules",
        standard: "Custom Rule Book",
      },
    ];
  }

  async _loadSettings() {
    try {
      const data = await chrome.storage.local.get({
        viewportSettings: {
          viewportMode: "desktop",
          viewportWidth: 1280,
          viewportHeight: 800,
        },
      });
      this.viewportSettings = data.viewportSettings;
      this.requestUpdate();
    } catch {}
  }

  updated(changedProperties) {
    if (changedProperties.has("progress") && this.progress) {
      this._addLogEntry(this.progress);
    }
    if (changedProperties.has("isAnalyzing")) {
      if (this.isAnalyzing) {
        this.logEntries = [
          { time: this._logTime(), msg: "Starting analysis...", done: false },
        ];
      } else if (this.logEntries.length > 0) {
        const last = {
          ...this.logEntries[this.logEntries.length - 1],
          done: true,
        };
        this.logEntries = [
          ...this.logEntries.slice(0, -1),
          last,
          { time: this._logTime(), msg: "Done.", done: true },
        ];
      }
    }
    const el = this.shadowRoot?.getElementById("terminal-log");
    if (el) el.scrollTop = el.scrollHeight;
  }

  _addLogEntry(progress) {
    const msg = progress.message || "";
    if (!msg) return;
    const last = this.logEntries[this.logEntries.length - 1];
    if (last && last.msg === msg) return;
    this.logEntries = [
      ...this.logEntries,
      { time: this._logTime(), msg, done: false },
    ];
  }

  _logTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  }

  get _isAnalyzablePage() {
    const url = this.pageInfo?.url || "";
    if (!url.startsWith("http://") && !url.startsWith("https://")) return false;
    // Chrome blocks content script injection on these pages
    const blocked = [
      "chromewebstore.google.com",
      "chrome.google.com/webstore",
      "microsoftedge.microsoft.com/addons",
      "addons.mozilla.org",
    ];
    return !blocked.some((domain) => url.includes(domain));
  }

  async _fetchPageInfo() {
    if (this.isAnalyzing) return;
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tab) {
        this.pageInfo = {
          title: tab.title || "Untitled",
          url: tab.url || "",
        };
      }
    } catch {
      this.pageInfo = { title: "Unable to detect page", url: "" };
    }
  }

  _setViewportMode(mode) {
    this.viewportSettings = { ...this.viewportSettings, viewportMode: mode };
    chrome.storage.local.set({ viewportSettings: this.viewportSettings });
  }

  _setViewportDimension(key, value) {
    this.viewportSettings = { ...this.viewportSettings, [key]: value };
    chrome.storage.local.set({ viewportSettings: this.viewportSettings });
  }

  async _startAnalysis() {
    // v2 needs no provider connection — the modules measure the page directly.
    if (this.isAnalyzing) return;
    this.dispatchEvent(new CustomEvent("analysis-start"));
    try {
      await chrome.runtime.sendMessage({
        type: "START_ANALYSIS",
        payload: {
          viewportSettings: this.viewportSettings,
        },
      });
    } catch (err) {
      console.error("[enigmaux] Failed to start analysis:", err);
      this.dispatchEvent(new CustomEvent("analysis-end"));
    }
  }

  async _cancelAnalysis() {
    try {
      await chrome.runtime.sendMessage({ type: "CANCEL_ANALYSIS" });
    } catch {
      /* ignore */
    }
    this.dispatchEvent(new CustomEvent("analysis-end"));
  }

  render() {
    // v2 runs entirely in-page: DOM measurement, computed styles, token
    // comparison. No model call, so no provider connection is required.
    const canAnalyze = this._isAnalyzablePage;

    return html`
      ${this.pageInfo
        ? html`
            <div class="page-info">
              <div class="page-title">${this.pageInfo.title}</div>
              <div class="page-url">${this.pageInfo.url}</div>
              ${!this._isAnalyzablePage && this.pageInfo.url
                ? html`
                    <div class="page-warning">
                      Navigate to a website to analyze.
                    </div>
                  `
                : ""}
            </div>
          `
        : ""}
      <div class="section-header">Modules</div>
      <div class="modules-list">
        ${this._modules.map(
          (m) => html`
            <div class="module-row">
              <div class="module-text">
                <span class="module-name">${m.name}</span>
                <span class="module-desc">${m.desc}</span>
              </div>
              <span class="module-standard">${m.standard}</span>
            </div>
          `,
        )}
      </div>
      <div class="modules-note">
        All three modules are measured directly in the page — no AI model, no
        sampling. Every finding carries the value measured and the value
        required.
      </div>

      <div class="section-header">Analysis Viewport</div>
      <div class="settings-card" style="margin-bottom: 16px;">
        <select
          class="field-select"
          .value="${this.viewportSettings.viewportMode}"
          @change="${(e) => this._setViewportMode(e.target.value)}"
        >
          <option value="desktop">Desktop — 1440 × 900</option>
          <option value="mobile">Mobile — 390 × 844</option>
          <option value="custom">Custom resolution</option>
        </select>
        ${this.viewportSettings.viewportMode === "custom"
          ? html`
              <div style="display:flex; gap:8px; margin-top:8px;">
                <input
                  class="field-input"
                  type="number"
                  min="320"
                  max="3840"
                  .value="${this.viewportSettings.viewportWidth}"
                  @change="${(e) =>
                    this._setViewportDimension(
                      "viewportWidth",
                      e.target.value,
                    )}"
                  aria-label="Viewport width"
                  placeholder="Width"
                />
                <input
                  class="field-input"
                  type="number"
                  min="480"
                  max="2160"
                  .value="${this.viewportSettings.viewportHeight}"
                  @change="${(e) =>
                    this._setViewportDimension(
                      "viewportHeight",
                      e.target.value,
                    )}"
                  aria-label="Viewport height"
                  placeholder="Height"
                />
              </div>
            `
          : ""}
        <div
          style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); margin-top: 6px;"
        >
          DOM, responsive breakpoints, and screenshots use this emulated
          viewport.
        </div>
      </div>

      ${this.isAnalyzing
        ? html`
            <button class="analyze-btn analyzing" disabled>Analyzing...</button>
          `
        : html`
            <button
              class="analyze-btn"
              ?disabled="${!canAnalyze}"
              @click="${this._startAnalysis}"
            >
              Analyze Page
            </button>
          `}
      ${this.isAnalyzing && this.progress
        ? html`
            <div class="progress-container">
              <div class="progress-bar-wrapper">
                <div
                  class="progress-bar-fill"
                  style="width: ${this.progress.percent || 0}%"
                ></div>
              </div>

              <div class="terminal">
                <div class="terminal-header">
                  <span class="terminal-title">enigmaux — analysis</span>
                </div>
                <div class="terminal-body" id="terminal-log">
                  ${this.logEntries.map(
                    (entry, i) => html`
                      <div class="log-line">
                        <span class="log-time">${entry.time}</span>
                        <span class="log-prefix">▶</span>
                        <span
                          class="log-msg ${i === this.logEntries.length - 1
                            ? "active"
                            : ""} ${entry.done ? "success" : ""}"
                          >${entry.msg}</span
                        >
                      </div>
                    `,
                  )}
                </div>
              </div>

              <button class="cancel-btn" @click="${this._cancelAnalysis}">
                Cancel
              </button>
            </div>
          `
        : ""}

      <div class="section-header" style="margin-top: 20px;">Beta Features</div>
      <button class="flow-btn" @click="${this._openFlowBuilder}">
        <span style="display:flex;align-items:center;gap:6px;">
          <span>Flow Analysis</span>
        </span>
        <span class="flow-desc">Multi-page canvas builder</span>
      </button>
    `;
  }

  _openFlowBuilder() {
    const url = this.pageInfo?.url || "";
    const title = this.pageInfo?.title || "";
    let flowUrl = chrome.runtime.getURL("flow/index.html");
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
      flowUrl += `?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
    }
    chrome.tabs.create({ url: flowUrl });
  }

}

customElements.define("enigmaux-scanner", EnigmaUXScanner);
