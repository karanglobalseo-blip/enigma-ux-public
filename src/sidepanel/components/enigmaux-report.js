/**
 * enigmaux — Report Component
 *
 * <enigmaux-report> — Minimal report viewer
 * Score gauge, profile tabs, expandable heuristic cards, accessibility audit
 */

import { LitElement, html, css } from "lit";
import "./enigmaux-score.js";

export class EnigmaUXReport extends LitElement {
  static properties = {
    report: { type: Object },
    history: { type: Array },
    showHistory: { type: Boolean },
    activeProfile: { type: String },
    expandedHeuristic: { type: String },
    copied: { type: Boolean },
    activeFilter: { type: String },
    copiedFix: { type: String },
    heatmapActive: { type: Boolean },
  };

  static styles = css`
    :host {
      display: block;
      padding: 16px;
    }

    /* ─── Empty State ────────────────────────── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }

    .empty-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--sx-text-secondary, #b4b4bc);
      margin-bottom: 4px;
    }

    .empty-desc {
      font-size: 12px;
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Overall Score ──────────────────────── */
    .overall-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 0;
      margin-bottom: 16px;
    }

    .report-meta {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 10px;
      text-align: center;
      line-height: 1.6;
    }

    /* ─── Profile Tabs ───────────────────────── */
    .profile-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 16px;
      overflow-x: auto;
    }

    .profile-tab {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 7px 12px;
      border-radius: 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: var(--sx-bg-card, #1c1c1f);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      white-space: nowrap;
      font-family: inherit;
    }

    .profile-tab:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .profile-tab.active {
      border-color: var(--sx-accent, #3b82f6);
      color: var(--sx-text-primary, #ededf0);
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
    }

    .profile-tab-score {
      font-weight: 700;
      font-size: 11px;
    }

    /* ─── Section Header ─────────────────────── */
    .section-header {
      font-size: 11px;
      font-weight: 600;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 10px;
      margin-top: 8px;
    }

    /* ─── Heuristic Cards ────────────────────── */
    .heuristic-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 20px;
    }

    .heuristic-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
      transition: border-color 150ms ease;
    }

    .heuristic-card:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .heuristic-header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      cursor: pointer;
      user-select: none;
    }

    .heuristic-score-badge {
      min-width: 36px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-align: center;
    }

    .heuristic-score-badge.high {
      background: var(--sx-success-dim, rgba(34, 197, 94, 0.1));
      color: var(--sx-success, #22c55e);
    }

    .heuristic-score-badge.mid {
      background: var(--sx-warning-dim, rgba(234, 179, 8, 0.1));
      color: var(--sx-warning, #eab308);
    }

    .heuristic-score-badge.low {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-error, #ef4444);
    }

    .heuristic-name {
      flex: 1;
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-primary, #ededf0);
    }

    .heuristic-chevron {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      transition: transform 150ms ease;
    }

    .heuristic-chevron.open {
      transform: rotate(90deg);
    }

    .heuristic-detail {
      padding: 0 12px 12px;
      border-top: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
    }

    .heuristic-summary {
      font-size: 12px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.5;
      padding-top: 10px;
      margin-bottom: 10px;
    }

    /* ─── Issues ──────────────────────────────── */
    .issue-item {
      display: flex;
      gap: 8px;
      padding: 8px 4px;
      border-bottom: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
      border-radius: 4px;
      cursor: pointer;
      transition: background 150ms ease;
    }

    .issue-item:hover {
      background: rgba(59, 130, 246, 0.06);
    }

    .issue-item:last-child {
      border-bottom: none;
    }

    /* ─── Heatmap Toggle ────────────────────────── */
    .heatmap-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 0 0 14px;
    }

    .heatmap-label {
      font-size: 11px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-weight: 500;
    }

    .heatmap-switch {
      position: relative;
      width: 36px;
      height: 20px;
      background: var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      cursor: pointer;
      transition: background 200ms ease;
      border: none;
      padding: 0;
    }

    .heatmap-switch::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--sx-text-tertiary, #8a8a96);
      transition:
        transform 200ms ease,
        background 200ms ease;
    }

    .heatmap-switch.active {
      background: rgba(239, 68, 68, 0.25);
    }

    .heatmap-switch.active::after {
      transform: translateX(16px);
      background: #ef4444;
    }

    .severity-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
      margin-top: 6px;
    }

    .severity-dot.critical {
      background: var(--sx-error, #ef4444);
    }
    .severity-dot.moderate {
      background: var(--sx-warning, #eab308);
    }
    .severity-dot.minor {
      background: var(--sx-success, #22c55e);
    }

    .issue-content {
      flex: 1;
    }

    .issue-desc {
      font-size: 12px;
      color: var(--sx-text-primary, #ededf0);
      line-height: 1.4;
    }

    .issue-recommendation {
      font-size: 11px;
      color: var(--sx-accent, #3b82f6);
      margin-top: 3px;
      line-height: 1.4;
    }

    .audience-label {
      display: inline-block;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      color: var(--sx-text-tertiary, #8a8a96);
      margin: 8px 0 3px;
    }

    .design-guidance {
      font-size: 12px;
      line-height: 1.45;
      color: var(--sx-text-primary, #ededf0);
    }

    .location-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-top: 6px;
      padding: 3px 7px;
      border-radius: 4px;
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.1));
      color: var(--sx-accent, #3b82f6);
      font-size: 10px;
      cursor: pointer;
    }

    .issue-element {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 2px;
      font-family: "SF Mono", Monaco, monospace;
    }

    /* ─── Code Fix Block ──────────────────────── */
    .code-fix-block {
      margin-top: 6px;
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
    }

    .code-fix-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 8px;
      background: rgba(59, 130, 246, 0.08);
      font-size: 10px;
      color: var(--sx-accent, #3b82f6);
    }

    .code-fix-copy {
      padding: 2px 6px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 3px;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 9px;
      cursor: pointer;
      font-family: inherit;
      transition: all 150ms ease;
    }

    .code-fix-copy:hover {
      color: var(--sx-accent, #3b82f6);
      border-color: var(--sx-accent, #3b82f6);
    }

    .code-fix-copy.copied {
      color: var(--sx-success, #22c55e);
      border-color: rgba(34, 197, 94, 0.3);
    }

    .code-fix-pre {
      padding: 8px;
      background: rgba(0, 0, 0, 0.3);
      font-family: "SF Mono", Monaco, "Cascadia Code", monospace;
      font-size: 11px;
      line-height: 1.5;
      color: var(--sx-text-secondary, #b4b4bc);
      white-space: pre-wrap;
      word-break: break-all;
      margin: 0;
    }

    .code-fix-label {
      font-size: 9px;
      color: var(--sx-text-tertiary, #8a8a96);
      padding: 2px 8px 0;
      background: rgba(0, 0, 0, 0.3);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .code-fix-label:first-of-type {
      padding-top: 4px;
    }

    /* ─── Priority Badge ──────────────────────── */
    .priority-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 9px;
      font-weight: 600;
      margin-left: 4px;
      letter-spacing: 0.3px;
    }

    .priority-badge.quick-win {
      background: rgba(234, 179, 8, 0.12);
      color: #eab308;
    }

    .priority-badge.high {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-error, #ef4444);
    }

    .effort-tag {
      display: inline-flex;
      align-items: center;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 9px;
      margin-left: 3px;
    }

    .effort-tag.easy {
      background: var(--sx-success-dim, rgba(34, 197, 94, 0.1));
      color: var(--sx-success, #22c55e);
    }

    .effort-tag.hard {
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
      color: var(--sx-text-tertiary, #8a8a96);
    }

    /* ─── Filter Bar ─────────────────────────── */
    .filter-bar {
      display: flex;
      gap: 4px;
      margin-bottom: 12px;
      overflow-x: auto;
    }

    .filter-btn {
      padding: 4px 10px;
      border-radius: 12px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 10px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
      white-space: nowrap;
    }

    .filter-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .filter-btn.active {
      background: var(--sx-accent-dim, rgba(59, 130, 246, 0.08));
      border-color: var(--sx-accent, #3b82f6);
      color: var(--sx-accent, #3b82f6);
    }

    .filter-count {
      font-weight: 700;
    }

    /* ─── Positives ──────────────────────────── */
    .positive-item {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 3px 0;
      font-size: 12px;
      color: var(--sx-success, #22c55e);
    }

    .positive-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--sx-success, #22c55e);
      flex-shrink: 0;
      margin-top: 6px;
    }

    /* ─── Accessibility Audit ────────────────── */
    .a11y-section {
      margin-bottom: 20px;
    }

    .a11y-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      overflow: hidden;
    }

    .a11y-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
    }

    .a11y-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .a11y-score-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
    }

    .a11y-check {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 12px;
      border-top: 1px solid var(--sx-border, rgba(255, 255, 255, 0.04));
      font-size: 12px;
    }

    .check-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .check-dot.pass {
      background: var(--sx-success, #22c55e);
    }
    .check-dot.warning {
      background: var(--sx-warning, #eab308);
    }
    .check-dot.fail {
      background: var(--sx-error, #ef4444);
    }

    .a11y-name {
      flex: 1;
      color: var(--sx-text-secondary, #b4b4bc);
    }

    .a11y-message {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      max-width: 45%;
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* ─── Export Button ───────────────────────── */
    .export-bar {
      position: sticky;
      bottom: 0;
      padding: 12px 0;
      background: linear-gradient(
        transparent,
        var(--sx-bg-primary, #111113) 25%
      );
    }

    .export-btn {
      width: 100%;
      padding: 9px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: var(--sx-bg-card, #1c1c1f);
      color: var(--sx-text-secondary, #b4b4bc);
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: all 150ms ease;
      font-family: inherit;
    }

    .export-btn:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
      color: var(--sx-text-primary, #ededf0);
    }

    .export-btn.copied {
      color: var(--sx-success, #22c55e);
      border-color: rgba(34, 197, 94, 0.2);
    }

    .export-actions {
      display: flex;
      gap: 6px;
    }

    .export-btn.html {
      border-color: rgba(16, 185, 129, 0.3);
      color: #10b981;
    }

    .export-btn.html:hover {
      background: rgba(16, 185, 129, 0.08);
    }

    .export-btn.json {
      border-color: rgba(245, 158, 11, 0.3);
      color: #f59e0b;
    }

    .export-btn.json:hover {
      background: rgba(245, 158, 11, 0.08);
    }

    .export-btn.pdf {
      border-color: rgba(59, 130, 246, 0.2);
      color: var(--sx-accent, #3b82f6);
    }

    .export-btn.pdf:hover {
      background: rgba(59, 130, 246, 0.06);
    }

    /* ─── History List ────────────────────────── */
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .history-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 8px;
      cursor: pointer;
      transition: all 150ms ease;
    }

    .history-item:hover {
      border-color: var(--sx-border-hover, rgba(255, 255, 255, 0.1));
    }

    .history-score {
      min-width: 36px;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 700;
      text-align: center;
    }

    .history-score.high {
      background: var(--sx-success-dim);
      color: var(--sx-success);
    }
    .history-score.mid {
      background: var(--sx-warning-dim);
      color: var(--sx-warning);
    }
    .history-score.low {
      background: var(--sx-error-dim);
      color: var(--sx-error);
    }

    .history-details {
      flex: 1;
      min-width: 0;
    }

    .history-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--sx-text-primary, #ededf0);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-meta {
      font-size: 10px;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 1px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .history-delete {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      border: none;
      background: transparent;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 150ms ease;
      flex-shrink: 0;
    }

    .history-delete:hover {
      color: var(--sx-error, #ef4444);
      background: var(--sx-error-dim, rgba(239, 68, 68, 0.1));
    }

    .history-empty {
      text-align: center;
      padding: 32px 16px;
      color: var(--sx-text-tertiary, #8a8a96);
      font-size: 12px;
    }

    /* ─── V2 Three Module Scores & Findings ─── */
    .v2-modules {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 20px;
    }
    .v2-module-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      padding: 14px 16px;
    }
    .v2-module-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }
    .v2-module-title {
      font-size: 11px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .v2-module-score {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.1;
      margin: 4px 0 6px;
    }
    .v2-module-desc {
      font-size: 12px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.4;
    }
    .v2-module-src {
      font-size: 10px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-top: 6px;
    }

    .v2-findings {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 24px;
    }
    .v2-finding-card {
      background: var(--sx-bg-card, #1c1c1f);
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.08));
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .v2-finding-top {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .v2-sev {
      font-size: 10px;
      font-family: monospace;
      font-weight: 600;
      padding: 2px 6px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .v2-sev.critical { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
    .v2-sev.serious { background: rgba(249, 115, 22, 0.2); color: #f97316; }
    .v2-sev.moderate { background: rgba(234, 179, 8, 0.2); color: #eab308; }
    .v2-sev.not_assessed { background: rgba(59, 130, 246, 0.2); color: #60a5fa; }
    .v2-tag {
      font-size: 10px;
      font-family: monospace;
      background: rgba(255, 255, 255, 0.06);
      color: var(--sx-text-secondary, #b4b4bc);
      padding: 2px 6px;
      border-radius: 4px;
    }
    .v2-prov {
      font-size: 10px;
      font-family: monospace;
      color: var(--sx-text-tertiary, #8a8a96);
      margin-left: auto;
    }
    .v2-finding-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--sx-text-primary, #ededf0);
    }
    .v2-finding-plain {
      font-size: 12.5px;
      color: var(--sx-text-secondary, #b4b4bc);
      line-height: 1.45;
    }
    .v2-gauge {
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.06));
      border-radius: 6px;
      background: rgba(0, 0, 0, 0.2);
      font-size: 11.5px;
      overflow: hidden;
      margin-top: 4px;
    }
    .v2-gauge-row {
      display: grid;
      grid-template-columns: 80px 1fr auto;
      gap: 8px;
      padding: 6px 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      align-items: center;
    }
    .v2-gauge-row:last-child { border-bottom: none; }
    .v2-gauge-lab { font-family: monospace; font-size: 9.5px; color: var(--sx-text-tertiary, #8a8a96); }
    .v2-gauge-val { font-family: monospace; font-weight: 500; font-size: 11px; }
    .v2-gauge-val.fail { color: #ef4444; }
    .v2-gauge-val.fix { color: #22c55e; }
    .v2-todo {
      background: rgba(59, 130, 246, 0.08);
      border-left: 3px solid #3b82f6;
      padding: 8px 10px;
      border-radius: 4px;
      font-size: 12px;
      color: var(--sx-text-primary, #ededf0);
      margin-top: 4px;
    }
    .v2-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 6px;
      flex-wrap: wrap;
    }
    .v2-btn-jump, .v2-btn-copy {
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--sx-border, rgba(255, 255, 255, 0.12));
      background: transparent;
      color: #60a5fa;
      cursor: pointer;
      font-family: inherit;
      transition: background 120ms ease;
    }
    .v2-btn-jump:hover, .v2-btn-copy:hover {
      background: rgba(96, 165, 250, 0.1);
    }
  `;

  constructor() {
    super();
    this.report = null;
    this.history = [];
    this.showHistory = false;
    this.activeProfile = "";
    this.expandedHeuristic = "";
    this.copied = false;
    this.activeFilter = "all";
    this.copiedFix = "";
    this.heatmapActive = false;
  }

  updated(changedProperties) {
    if (changedProperties.has("report") && this.report) {
      const profileIds = Object.keys(this.report.profileResults || {});
      if (profileIds.length > 0 && !this.activeProfile) {
        this.activeProfile = profileIds[0];
      }
    }
  }

  _toggleHeuristic(id) {
    this.expandedHeuristic = this.expandedHeuristic === id ? "" : id;
  }

  // ─── Overlay Methods ──────────────────────────────────────────────────

  _highlightIssue(issue) {
    const sel = issue.selector || issue.element;
    if (!sel) return;
    chrome.runtime
      .sendMessage({
        type: "HIGHLIGHT_ELEMENT",
        payload: {
          selector: sel,
          description: issue.title || issue.description,
          severity: issue.severity,
        },
      })
      .catch(() => {});
  }

  _copyFindingMarkdown(issue, idx) {
    const lines = [
      `### [${(issue.severity || "MODERATE").toUpperCase()}] ${issue.title || "Finding"}`,
      "",
      `- **Criterion:** ${issue.criterion || "Design / Accessibility"}`,
    ];
    if (issue.selector) lines.push(`- **Selector:** \`${issue.selector}\``);
    lines.push(`- **Measured:** ${issue.gauge?.measuredVal || issue.measured || "Issue detected"}`);
    lines.push(`- **Required:** ${issue.gauge?.requiredVal || issue.required || "Expected standard"}`);
    lines.push(`- **After Fix:** ${issue.gauge?.afterFixVal || issue.afterFix || "Pass"}`);
    if (issue.whatDesignerDoes) {
      lines.push(`- **What the designer does:** ${issue.whatDesignerDoes}`);
    }
    const text = lines.join("\n");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.copiedFix = `f${idx}`;
        this.requestUpdate();
        setTimeout(() => {
          this.copiedFix = "";
          this.requestUpdate();
        }, 1500);
      });
    }
  }

  _clearHighlight() {
    chrome.runtime
      .sendMessage({
        type: "CLEAR_HIGHLIGHT",
        payload: {},
      })
      .catch(() => {});
  }

  _showIssue(issue) {
    this._highlightIssue(issue);
  }

  _toggleHeatmap() {
    this.heatmapActive = !this.heatmapActive;

    if (this.heatmapActive) {
      // Collect all issues with element selectors from all profiles
      const allIssues = [];
      Object.values(this.report?.profileResults || {}).forEach((pr) => {
        (pr.evaluations || []).forEach((ev) => {
          (ev.issues || []).forEach((issue) => {
            if (issue.element) {
              allIssues.push({
                element: issue.element,
                severity: issue.severity,
                description: issue.description,
              });
            }
          });
        });
      });

      chrome.runtime
        .sendMessage({
          type: "SHOW_HEATMAP",
          payload: { issues: allIssues },
        })
        .catch(() => {});
    } else {
      chrome.runtime
        .sendMessage({
          type: "CLEAR_HEATMAP",
          payload: {},
        })
        .catch(() => {});
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Clean up overlays when component is removed
    chrome.runtime
      .sendMessage({ type: "CLEAR_OVERLAYS", payload: {} })
      .catch(() => {});
  }

  _getScoreClass(score) {
    if (score >= 71) return "high";
    if (score >= 41) return "mid";
    return "low";
  }

  _downloadHTML() {
    if (!this.report) return;
    const content = this.report.html || this.report.interactive;
    if (!content) return;
    const hostname = this._shortenUrl(this.report.url)
      .replace(/[/.:]/g, "-")
      .replace(/-+/g, "-");
    const filename = `enigma-report-${hostname}.html`;
    const blob = new Blob([content], {
      type: "text/html;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  _downloadJSON() {
    if (!this.report) return;
    const jsonContent = this.report.json
      ? (typeof this.report.json === "string" ? this.report.json : JSON.stringify(this.report.json, null, 2))
      : JSON.stringify(this.report, null, 2);
    const hostname = this._shortenUrl(this.report.url)
      .replace(/[/.:]/g, "-")
      .replace(/-+/g, "-");
    const filename = `enigma-report-${hostname}.json`;
    const blob = new Blob([jsonContent], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  _downloadMarkdown() {
    if (!this.report?.markdown) return;
    const hostname = this._shortenUrl(this.report.url)
      .replace(/[/.:]/g, "-")
      .replace(/-+/g, "-");
    const filename = `design-change-${hostname}.md`;
    const blob = new Blob([this.report.markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    this.copied = true;
    setTimeout(() => {
      this.copied = false;
    }, 2000);
  }

  async _downloadPDF() {
    if (!this.report) return;
    try {
      // Lazy load PDF module to avoid ~800KB bundle bloat
      const { generatePDF } =
        await import("../../../extension/core/pdf-export.js");
      const blob = generatePDF(this.report);
      const hostname = this._shortenUrl(this.report.url)
        .replace(/[/.:]/g, "-")
        .replace(/-+/g, "-");
      const filename = `enigmaux-report-${hostname}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("[enigmaux] PDF generation failed:", err);
    }
  }

  _renderV2Report(r) {
    const a = r.accessibilityResults || {};
    const t = r.tokenResults || null;
    const rb = r.ruleBookResults || null;
    const aScore = r.accessibilityScore ?? a.score ?? 0;
    const aScoreColor = aScore < 50 ? "#ef4444" : aScore < 75 ? "#f97316" : "#22c55e";
    const tScore = r.tokenScore ?? t?.score;
    const tScoreColor = tScore == null ? "#8a8a96" : tScore < 50 ? "#ef4444" : tScore < 75 ? "#eab308" : "#22c55e";
    const rbPass = rb?.passCount ?? 0;
    const rbApp = rb?.applicableCount ?? 20;
    const rbHasCrit = Boolean(rb?.hasCriticalFailure);
    const rbScoreColor = rbHasCrit ? "#ef4444" : (rb?.failCount > 0 ? "#f97316" : "#22c55e");

    const issues = r.issues || [];

    return html`
      <div class="v2-modules">
        <div class="v2-module-card">
          <div class="v2-module-header">
            <span class="v2-module-title">ACCESSIBILITY — WCAG 2.2 AA</span>
            ${a.capped ? html`<span class="v2-sev critical">Capped at 49</span>` : ""}
          </div>
          <div class="v2-module-score" style="color: ${aScoreColor}">
            ${aScore}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">/100</small>
          </div>
          <div class="v2-module-desc">
            ${a.passCount ?? 0} pass, ${a.warnCount ?? 0} warn, ${a.failCount ?? 0} fail.
            ${a.capped ? "Score capped at 49 due to critical focus indicator failure." : ""}
          </div>
          <div class="v2-module-src">axe-core rules · deterministic</div>
        </div>

        ${t ? html`
          <div class="v2-module-card">
            <div class="v2-module-header">
              <span class="v2-module-title">TOKEN CONFORMANCE</span>
            </div>
            <div class="v2-module-score" style="color: ${tScoreColor}">
              ${tScore}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">%</small>
            </div>
            <div class="v2-module-desc">
              Values matching Sample Design System token set.
            </div>
            <div class="v2-module-src">computed styles vs token set · deterministic</div>
          </div>
        ` : ""}

        ${rb ? html`
          <div class="v2-module-card">
            <div class="v2-module-header">
              <span class="v2-module-title">CUSTOM RULE BOOK</span>
            </div>
            <div class="v2-module-score" style="color: ${rbScoreColor}">
              ${rbPass}<small style="font-size: 14px; color: var(--sx-text-tertiary, #8a8a96); font-weight: 500;">/${rbApp}</small>
            </div>
            <div class="v2-module-desc">
              ${rbApp} applicable rules of 20. ${rbPass} pass, ${rb.failCount ?? 0} fail, ${rb.naCount ?? 0} n/a.
            </div>
            <div class="v2-module-src">Custom Rule Book · deterministic</div>
          </div>
        ` : ""}
      </div>

      <div class="section-header">Findings (${issues.length})</div>
      <div class="v2-findings">
        ${issues.map((iss, idx) => {
          const sev = iss.severity || "moderate";
          const prov = iss.provenance || iss.source || "axe-core";
          const g = iss.gauge || {};
          const mVal = g.measuredVal || iss.measured || "Issue detected";
          const rVal = g.requiredVal || iss.required || "Expected standard";
          const fVal = g.afterFixVal || iss.afterFix || "Pass";
          const isCopied = this.copiedFix === `f${idx + 1}`;

          return html`
            <div class="v2-finding-card">
              <div class="v2-finding-top">
                <span class="v2-sev ${sev}">${sev.replace("_", " ")}</span>
                <span class="v2-tag">${iss.criterion || "Rule"}</span>
                <span class="v2-prov">${prov}</span>
              </div>
              <div class="v2-finding-title">${iss.title}</div>
              <div class="v2-finding-plain">${iss.plain || iss.description}</div>

              ${iss.isScopeGap ? html`
                <div class="v2-gauge">
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">SCOPE</span>
                    <span>${g.scopeText || "Audited pages"}</span>
                    <span class="v2-gauge-val fail">${g.scopeVal || "1 of 4"}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">NEEDED</span>
                    <span>${g.neededText || "All journey pages"}</span>
                    <span class="v2-gauge-val fix">${g.neededVal || "4 of 4"}</span>
                  </div>
                </div>
              ` : html`
                <div class="v2-gauge">
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">MEASURED</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${iss.measured || mVal}</span>
                    <span class="v2-gauge-val fail">${mVal}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">REQUIRED</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${iss.required || rVal}</span>
                    <span class="v2-gauge-val">${rVal}</span>
                  </div>
                  <div class="v2-gauge-row">
                    <span class="v2-gauge-lab">AFTER FIX</span>
                    <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${iss.afterFix || fVal}</span>
                    <span class="v2-gauge-val fix">${fVal}</span>
                  </div>
                </div>
              `}

              ${iss.whatDesignerDoes ? html`
                <div class="v2-todo">
                  <strong style="display: block; font-size: 10px; font-family: monospace; color: #60a5fa; margin-bottom: 2px;">WHAT THE DESIGNER DOES</strong>
                  ${iss.whatDesignerDoes}
                </div>
              ` : ""}

              <div class="v2-actions">
                ${iss.selector ? html`
                  <button class="v2-btn-jump" @click="${() => this._highlightIssue(iss)}">
                    Highlight on page
                  </button>
                ` : ""}
                <button class="v2-btn-copy" @click="${() => this._copyFindingMarkdown(iss, idx + 1)}">
                  ${isCopied ? "Copied ✓" : "Copy Markdown"}
                </button>
              </div>
            </div>
          `;
        })}
      </div>

      <div class="export-bar">
        <div class="export-actions">
          <button
            class="export-btn html"
            @click="${this._downloadHTML}"
            title="Download self-contained offline HTML report"
          >
            ↓ HTML Deliverable
          </button>
          <button
            class="export-btn json"
            @click="${this._downloadJSON}"
            title="Download v2.0 JSON schema export"
          >
            ↓ JSON (v2.0)
          </button>
          <button
            class="export-btn ${this.copied ? "copied" : ""}"
            @click="${this._downloadMarkdown}"
            title="Download Markdown summary"
          >
            ${this.copied ? "Downloaded ✓" : "↓ Markdown"}
          </button>
        </div>
      </div>
    `;
  }

  render() {
    // History mode
    if (this.showHistory) {
      return this._renderHistory();
    }

    if (!this.report) {
      return html`
        <div class="empty-state">
          <div class="empty-title">No report yet</div>
          <div class="empty-desc">Go to Scan tab to analyze a page.</div>
        </div>
      `;
    }

    const r = this.report;
    const isV2 = Boolean(r.modules || r.accessibilityResults || r.tokenResults || r.ruleBookResults);
    if (isV2) {
      return this._renderV2Report(r);
    }
    const activeResults = r.profileResults?.[this.activeProfile];

    return html`
      <div class="overall-section">
        <enigmaux-score
          value="${r.overallScore || 0}"
          label="Overall UX Score"
          size="lg"
        ></enigmaux-score>
        <div class="report-meta">
          ${this._shortenUrl(r.url)}${r.model
            ? html`<br />${r.model} · `
            : ""}${r.mode === "deep" ? "Deep" : "Quick"}
          ${r.timestamp
            ? html` · ${new Date(r.timestamp).toLocaleString()}`
            : ""}
          ${r.costSummary
            ? html`<br /><span
                  style="color: ${r.costSummary.isLocal
                    ? "var(--sx-success, #22c55e)"
                    : "var(--sx-warning, #eab308)"}"
                  >${r.costSummary.formatted}</span
                >`
            : ""}
        </div>
      </div>

      <div class="heatmap-toggle">
        <span class="heatmap-label">Heatmap</span>
        <button
          class="heatmap-switch ${this.heatmapActive ? "active" : ""}"
          @click="${this._toggleHeatmap}"
          title="${this.heatmapActive
            ? "Heatmap is ON — click to hide"
            : "Show issue heatmap on page"}"
        ></button>
      </div>

      <div class="profile-tabs">
        ${Object.entries(r.profileResults || {}).map(
          ([id, pr]) => html`
            <button
              class="profile-tab ${this.activeProfile === id ? "active" : ""}"
              @click="${() => (this.activeProfile = id)}"
              title="${pr.profile.custom
                ? `${pr.profile.ageRange || ""} · ${pr.profile.techLevel || ""} tech${pr.profile.goal ? ` · ${pr.profile.goal}` : ""}`
                : pr.profile.description?.en || ""}"
            >
              <span
                >${pr.profile.name?.en || id}${pr.profile.custom
                  ? html`<span
                      style="font-size: 8px; background: rgba(0,126,255,0.1); color: #007eff; padding: 0 4px; border-radius: 4px; margin-left: 4px; vertical-align: middle;"
                      >C</span
                    >`
                  : ""}</span
              >
              <span class="profile-tab-score">${pr.score}</span>
            </button>
          `,
        )}
      </div>

      ${activeResults
        ? html`
            ${this._renderFilterBar(activeResults)}
            <div class="section-header">Evaluations</div>
            <div class="heuristic-list">
              ${(activeResults.evaluations || []).map((ev) => {
                const filteredIssues = this._filterIssues(ev.issues || []);
                // Hide cards with no matching issues when filter is active
                if (this.activeFilter !== "all" && filteredIssues.length === 0)
                  return "";
                // Auto-expand when filter is active
                const isExpanded =
                  this.activeFilter !== "all" ||
                  this.expandedHeuristic === ev.heuristicId;
                return html`
                  <div class="heuristic-card">
                    <div
                      class="heuristic-header"
                      @click="${() => this._toggleHeuristic(ev.heuristicId)}"
                    >
                      <span
                        class="heuristic-score-badge ${this._getScoreClass(
                          ev.score,
                        )}"
                        >${ev.score}</span
                      >
                      <span class="heuristic-name"
                        >${ev.heuristicName?.en || ev.heuristicId}</span
                      >
                      <span
                        class="heuristic-chevron ${isExpanded ? "open" : ""}"
                        >▶</span
                      >
                    </div>
                    ${isExpanded
                      ? html`
                          <div class="heuristic-detail">
                            <div class="heuristic-summary">${ev.summary}</div>
                            ${ev.error
                              ? html`
                                  <div
                                    class="error-hint"
                                    style="margin: 8px 0;"
                                  >
                                    <span class="error-hint-dot"></span>
                                    <div>
                                      <strong>AI evaluation failed:</strong>
                                      ${ev.error}
                                    </div>
                                  </div>
                                `
                              : ""}
                            ${filteredIssues.map(
                              (issue) => html`
                                <div
                                  class="issue-item"
                                  @mouseenter="${() =>
                                    this._highlightIssue(issue)}"
                                  @mouseleave="${() => this._clearHighlight()}"
                                >
                                  <span
                                    class="severity-dot ${issue.severity}"
                                  ></span>
                                  <div class="issue-content">
                                    <div class="issue-desc">
                                      ${issue.userSummary || issue.description}
                                      ${issue.isQuickWin
                                        ? html`<span
                                            class="priority-badge quick-win"
                                            >⚡ Quick Win</span
                                          >`
                                        : issue.priority === "high"
                                          ? html`<span
                                              class="priority-badge high"
                                              >HIGH</span
                                            >`
                                          : ""}
                                      ${issue.fixEffort === "easy"
                                        ? html`<span class="effort-tag easy"
                                            >Easy fix</span
                                          >`
                                        : issue.fixEffort === "hard"
                                          ? html`<span class="effort-tag hard"
                                              >Hard</span
                                            >`
                                          : ""}
                                    </div>
                                    ${issue.element
                                      ? html`
                                          <button
                                            class="location-chip"
                                            @click="${(e) => {
                                              e.stopPropagation();
                                              this._showIssue(issue);
                                            }}"
                                          >
                                            Show me where
                                          </button>
                                        `
                                      : ""}
                                    ${issue.whyItMatters
                                      ? html`
                                          <div class="audience-label">
                                            Why it matters
                                          </div>
                                          <div class="design-guidance">
                                            ${issue.whyItMatters}
                                          </div>
                                        `
                                      : ""}
                                    ${issue.designRecommendation ||
                                    issue.recommendation
                                      ? html`
                                          <div class="audience-label">
                                            Design recommendation
                                          </div>
                                          <div class="design-guidance">
                                            ${issue.designRecommendation ||
                                            issue.recommendation}
                                          </div>
                                        `
                                      : ""}
                                    ${issue.element
                                      ? html`
                                          <details style="margin-top: 7px;">
                                            <summary
                                              style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); cursor: pointer;"
                                            >
                                              Implementation details
                                            </summary>
                                            <div class="issue-element">
                                              ${issue.element}
                                            </div>
                                          </details>
                                        `
                                      : ""}
                                    ${issue.codeFix
                                      ? html`
                                          <div class="code-fix-block">
                                            <div class="code-fix-header">
                                              <span
                                                >Implementation handoff ·
                                                ${issue.codeFix.language.toUpperCase()}
                                                fix</span
                                              >
                                              <button
                                                class="code-fix-copy ${this
                                                  .copiedFix === issue.element
                                                  ? "copied"
                                                  : ""}"
                                                @click="${(e) => {
                                                  e.stopPropagation();
                                                  this._copyFix(issue);
                                                }}"
                                              >
                                                ${this.copiedFix ===
                                                issue.element
                                                  ? "Copied ✓"
                                                  : "Copy"}
                                              </button>
                                            </div>
                                            ${issue.codeFix.before
                                              ? html`
                                                  <div class="code-fix-label">
                                                    Before
                                                  </div>
                                                  <pre class="code-fix-pre">
${issue.codeFix.before}</pre
                                                  >
                                                `
                                              : ""}
                                            <div class="code-fix-label">
                                              After
                                            </div>
                                            <pre class="code-fix-pre">
${issue.codeFix.after}</pre
                                            >
                                          </div>
                                        `
                                      : ""}
                                  </div>
                                </div>
                              `,
                            )}
                            ${(ev.positives || []).map(
                              (p) => html`
                                <div class="positive-item">
                                  <span class="positive-dot"></span>
                                  <span>${p}</span>
                                </div>
                              `,
                            )}
                          </div>
                        `
                      : ""}
                  </div>
                `;
              })}
            </div>
          `
        : ""}
      ${r.accessibilityResults
        ? html`
            <div class="section-header">Accessibility Audit</div>
            <div class="a11y-section">
              <div class="a11y-card">
                <div class="a11y-header">
                  <span class="a11y-title"
                    >${r.accessibilityResults.passCount} pass ·
                    ${r.accessibilityResults.warnCount} warn ·
                    ${r.accessibilityResults.failCount} fail</span
                  >
                  <span
                    class="a11y-score-badge ${this._getScoreClass(
                      r.accessibilityResults.score,
                    )}"
                    >${r.accessibilityResults.score}</span
                  >
                </div>
                ${(r.accessibilityResults.checks || []).map(
                  (check) => html`
                    <div class="a11y-check">
                      <span class="check-dot ${check.status}"></span>
                      <span class="a11y-name">${check.name}</span>
                      <span class="a11y-message" title="${check.message}"
                        >${check.message}</span
                      >
                    </div>
                  `,
                )}
              </div>
            </div>

            ${r.accessibilityResults.wcagViolations?.length > 0
              ? html`
                  <div class="section-header">
                    WCAG Violations
                    <span
                      style="font-weight: 400; font-size: 10px; text-transform: none; letter-spacing: 0; color: var(--sx-text-tertiary, #8a8a96);"
                      >(axe-core)</span
                    >
                  </div>
                  <div class="a11y-section">
                    ${r.accessibilityResults.wcagViolations.map(
                      (v) => html`
                        <div class="a11y-card" style="margin-bottom: 6px;">
                          <div
                            style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;"
                          >
                            <span
                              style="
                    font-size: 9px; font-weight: 600; padding: 1px 6px; border-radius: 4px;
                    background: ${v.impact === "critical"
                                ? "rgba(239,68,68,0.15)"
                                : v.impact === "serious"
                                  ? "rgba(234,179,8,0.15)"
                                  : v.impact === "moderate"
                                    ? "rgba(59,130,246,0.15)"
                                    : "rgba(138,138,150,0.15)"};
                    color: ${v.impact === "critical"
                                ? "#ef4444"
                                : v.impact === "serious"
                                  ? "#eab308"
                                  : v.impact === "moderate"
                                    ? "#3b82f6"
                                    : "#8a8a96"};
                  "
                              >${v.impact}</span
                            >
                            ${v.tags?.length
                              ? html`<span
                                  style="font-size: 9px; color: var(--sx-text-tertiary, #8a8a96);"
                                  >${v.tags.join(", ")}</span
                                >`
                              : ""}
                          </div>
                          <div
                            style="font-size: 12px; font-weight: 500; color: var(--sx-text-primary, #ededf0); margin-bottom: 3px;"
                          >
                            ${v.help}
                          </div>
                          <div
                            style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); margin-bottom: 4px;"
                          >
                            ${v.description}
                          </div>
                          ${v.nodes?.length
                            ? html`
                                <div
                                  style="font-size: 10px; color: var(--sx-text-tertiary, #8a8a96); margin-bottom: 3px;"
                                >
                                  Affected elements (${v.nodes.length}):
                                </div>
                                ${v.nodes
                                  .slice(0, 3)
                                  .map(
                                    (n) => html`
                                      <div
                                        style="font-size: 10px; font-family: monospace; background: var(--sx-bg-main, #121214); padding: 4px 6px; border-radius: 4px; margin-bottom: 2px; color: var(--sx-text-secondary, #b4b4bc); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
                                      >
                                        ${n.target || n.html}
                                      </div>
                                    `,
                                  )}
                              `
                            : ""}
                          ${v.helpUrl
                            ? html`<a
                                href="${v.helpUrl}"
                                target="_blank"
                                rel="noopener"
                                style="font-size: 10px; color: var(--sx-accent, #3b82f6); text-decoration: none;"
                                >Learn more →</a
                              >`
                            : ""}
                        </div>
                      `,
                    )}
                  </div>
                `
              : ""}
            ${r.accessibilityResults.wcagPasses
              ? html`
                  <div
                    style="font-size: 11px; color: var(--sx-text-tertiary, #8a8a96); padding: 4px 0; margin-bottom: 12px;"
                  >
                    ✓ ${r.accessibilityResults.wcagPasses} WCAG rules passed
                  </div>
                `
              : ""}
          `
        : ""}

      <div class="export-bar">
        <div class="export-actions">
          <button
            class="export-btn html"
            @click="${this._downloadHTML}"
            title="Download self-contained offline HTML report"
          >
            ↓ HTML Deliverable
          </button>
          <button
            class="export-btn ${this.copied ? "copied" : ""}"
            @click="${this._downloadMarkdown}"
            title="Download Markdown summary"
          >
            ${this.copied ? "Downloaded ✓" : "↓ Markdown"}
          </button>
          <button
            class="export-btn json"
            @click="${this._downloadJSON}"
            title="Download v2.0 JSON schema export"
          >
            ↓ JSON
          </button>
          <button class="export-btn pdf" @click="${this._downloadPDF}">
            ↓ PDF
          </button>
        </div>
      </div>
    `;
  }

  _renderHistory() {
    if (!this.history || this.history.length === 0) {
      return html`
        <div class="history-empty">
          No past reports yet. Analyze a page to start building history.
        </div>
      `;
    }

    return html`
      <div class="section-header" style="padding: 0 0 2px;">
        Past reports (${this.history.length})
      </div>
      <div class="history-list">
        ${this.history.map(
          (entry) => html`
            <div
              class="history-item"
              @click="${() => this._loadFromHistory(entry.id)}"
            >
              <span class="history-score ${this._getScoreClass(entry.score)}"
                >${entry.score}</span
              >
              <div class="history-details">
                <div class="history-title">
                  ${entry.title || entry.url || "Untitled"}
                </div>
                <div class="history-meta">
                  ${this._formatDate(entry.timestamp)}${entry.modules?.length
                    ? html` · ${entry.modules.join(" · ")}`
                    : ""}
                </div>
              </div>
              <button
                class="history-delete"
                @click="${(e) => {
                  e.stopPropagation();
                  this._deleteFromHistory(entry.id);
                }}"
                title="Delete"
              >
                ×
              </button>
            </div>
          `,
        )}
      </div>
    `;
  }

  _loadFromHistory(id) {
    this.dispatchEvent(
      new CustomEvent("load-report", {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  _deleteFromHistory(id) {
    this.dispatchEvent(
      new CustomEvent("delete-report", {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  _shortenUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      return (
        u.hostname +
        (u.pathname !== "/"
          ? u.pathname.substring(0, 30) + (u.pathname.length > 30 ? "..." : "")
          : "")
      );
    } catch {
      return url.substring(0, 40) + (url.length > 40 ? "..." : "");
    }
  }

  _formatDate(ts) {
    if (!ts) return "";
    try {
      const d = new Date(ts);
      const now = new Date();
      const diff = now - d;
      if (diff < 60000) return "Just now";
      if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
      return d.toLocaleDateString();
    } catch {
      return "";
    }
  }

  _copyFix(issue) {
    if (!issue.codeFix) return;
    const text = issue.codeFix.after;
    navigator.clipboard.writeText(text).then(() => {
      this.copiedFix = issue.element;
      setTimeout(() => {
        this.copiedFix = "";
      }, 2000);
    });
  }

  _filterIssues(issues) {
    if (this.activeFilter === "all") return issues;
    return issues.filter((issue) => {
      switch (this.activeFilter) {
        case "quick-wins":
          return (
            issue.isQuickWin ||
            (issue.priority === "high" && issue.fixEffort === "easy")
          );
        case "critical":
          return issue.severity === "critical";
        case "easy-fixes":
          return issue.fixEffort === "easy";
        default:
          return true;
      }
    });
  }

  _getFilterCounts(activeResults) {
    const allIssues = (activeResults.evaluations || []).flatMap(
      (ev) => ev.issues || [],
    );
    return {
      all: allIssues.length,
      quickWins: allIssues.filter(
        (i) =>
          i.isQuickWin || (i.priority === "high" && i.fixEffort === "easy"),
      ).length,
      critical: allIssues.filter((i) => i.severity === "critical").length,
      easyFixes: allIssues.filter((i) => i.fixEffort === "easy").length,
    };
  }

  _renderFilterBar(activeResults) {
    const counts = this._getFilterCounts(activeResults);
    if (counts.all === 0) return "";

    const filters = [
      { id: "all", label: "All", count: counts.all },
      { id: "quick-wins", label: "⚡ Quick Wins", count: counts.quickWins },
      { id: "critical", label: "🔴 Critical", count: counts.critical },
      { id: "easy-fixes", label: "Easy Fixes", count: counts.easyFixes },
    ];

    return html`
      <div class="filter-bar">
        ${filters.map(
          (f) => html`
            <button
              class="filter-btn ${this.activeFilter === f.id ? "active" : ""}"
              @click="${() => (this.activeFilter = f.id)}"
            >
              ${f.label} <span class="filter-count">${f.count}</span>
            </button>
          `,
        )}
      </div>
    `;
  }
}

customElements.define("enigmaux-report", EnigmaUXReport);
