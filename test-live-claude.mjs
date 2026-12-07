/**
 * Live End-to-End Test for Enigma UX using Anthropic Claude.
 *
 * Usage:
 *   $env:ANTHROPIC_API_KEY="your-api-key"
 *   node test-live-claude.mjs
 */

import { Analyzer } from './extension/core/analyzer.js';

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
  console.error('\x1b[31mError: ANTHROPIC_API_KEY environment variable is not set.\x1b[0m');
  console.log('\nTo run this test, set your API key first:\n');
  console.log('  PowerShell: $env:ANTHROPIC_API_KEY="sk-ant-..."');
  console.log('  CMD:        set ANTHROPIC_API_KEY=sk-ant-...');
  console.log('  Bash:       export ANTHROPIC_API_KEY="sk-ant-..."\n');
  process.exit(1);
}

// Sample web page DOM data to audit
const samplePageData = {
  meta: {
    title: 'Acme SaaS — Project Management Tool',
    lang: 'en',
    description: 'The fastest way to manage sprints, tasks, and roadmaps.'
  },
  structure: {
    headings: [
      { level: 1, text: 'Manage Projects Without the Chaos', selector: 'h1.hero-title' },
      { level: 2, text: 'Key Features', selector: 'h2#features' },
      { level: 2, text: 'Sign Up Today', selector: 'h2#signup' }
    ],
    landmarks: [
      { role: 'banner' },
      { role: 'main' },
      { role: 'contentinfo' }
    ],
    forms: [
      {
        hasSubmitButton: true,
        fields: [
          { type: 'email', name: 'email', label: '', placeholder: 'Enter your work email' },
          { type: 'password', name: 'password', label: 'Password' }
        ]
      }
    ]
  },
  navigation: {
    navCount: 1,
    breadcrumb: false,
    skipLinks: false,
    hasSearch: true
  },
  content: {
    textLength: 1420,
    wordCount: 230,
    images: [
      { src: '/logo.svg', hasAlt: true },
      { src: '/hero-dashboard.png', hasAlt: false }
    ],
    ctas: [
      { text: 'Get Started Free', selector: 'button.btn-primary' }
    ]
  },
  accessibility: {
    hasLangAttr: true,
    contrastResults: [
      { element: 'button.btn-primary', ratio: '3.1:1', required: '4.5:1', passes: false },
      { element: 'p.subtitle', ratio: '6.2:1', required: '4.5:1', passes: true }
    ],
    tabOrderIssues: [],
    unlabeledInteractives: ['button.icon-search']
  }
};

console.log('\x1b[36m=== Testing Enigma UX with Anthropic Claude ===\x1b[0m');
console.log('Selected Model: claude-haiku-4-5 (fast & cost-effective)');
console.log('Selected Profile: first-time');
console.log('Running analysis...\n');

const analyzer = new Analyzer({
  provider: 'claude',
  model: 'claude-haiku-4-5',
  apiKey: apiKey,
  mode: 'quick',
  profiles: ['first-time'],
  onProgress: (p) => {
    console.log(`  [${p.percent}%] ${p.phase.toUpperCase()}: ${p.message}`);
  }
});

try {
  const startTime = Date.now();
  const report = await analyzer.analyze({
    url: 'https://example.com/acme-saas',
    title: 'Acme SaaS — Project Management Tool',
    pageData: samplePageData,
    screenshot: null,
    timestamp: Date.now()
  });

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('\n\x1b[32m✔ Analysis completed successfully in ' + duration + 's!\x1b[0m\n');
  console.log('----------------------------------------------------');
  console.log(`📊 Overall UX Score:  ${report.overallScore}/100`);
  console.log(`♿ Accessibility:     ${report.accessibilityResults.score}/100`);
  console.log(`🐞 Total Issues:       ${report.issues.length}`);
  console.log(`⚡ Quick Wins:        ${report.issues.filter(i => i.isQuickWin).length}`);
  if (report.costSummary) {
    console.log(`💰 Estimated Cost:    ${report.costSummary.formatted}`);
  }
  console.log('----------------------------------------------------\n');

  console.log('\x1b[1mTop Issues Discovered:\x1b[0m');
  report.issues.slice(0, 3).forEach((issue, idx) => {
    const sev = issue.severity === 'critical' ? '🔴' : issue.severity === 'moderate' ? '🟡' : '🟢';
    console.log(`\n${idx + 1}. ${sev} [${issue.severity.toUpperCase()}] ${issue.userSummary || issue.description}`);
    if (issue.element) console.log(`   Location:       ${issue.element}`);
    if (issue.whyItMatters) console.log(`   Why it matters: ${issue.whyItMatters}`);
    if (issue.designRecommendation) console.log(`   Design guidance: ${issue.designRecommendation}`);
    if (issue.codeFix) {
      console.log(`   Handoff fix (${issue.codeFix.language}):`);
      console.log(`     ${issue.codeFix.after.split('\n').join('\n     ')}`);
    }
  });

  console.log('\n\x1b[32m✔ Test PASSED! Claude integration is working end-to-end.\x1b[0m');
} catch (err) {
  console.error('\n\x1b[31m✖ Analysis failed:\x1b[0m', err.message);
  process.exit(1);
}
