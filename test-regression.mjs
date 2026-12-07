import assert from 'node:assert/strict';
import test from 'node:test';

// Mock minimal chrome environment for Node.js test runner
globalThis.chrome = {
  runtime: {
    getURL: (path) => `chrome-extension://mock-id/${path}`,
    lastError: null
  },
  storage: {
    local: {
      get: async (keys) => (typeof keys === 'object' ? keys : {}),
      set: async () => {}
    }
  },
  debugger: {
    attach: async () => {},
    detach: async () => {},
    sendCommand: async () => {}
  },
  tabs: {
    create: async () => ({ id: 101 }),
    update: async () => {},
    remove: async () => {},
    sendMessage: () => {}
  }
};

// ─── 1. Viewport Tests ────────────────────────────────────────────────────────
test('viewport.js — resolveViewport', async (t) => {
  const { resolveViewport, VIEWPORT_PRESETS } = await import('./extension/core/viewport.js');

  await t.test('resolves desktop preset by default', () => {
    const vp = resolveViewport();
    assert.deepEqual(vp, VIEWPORT_PRESETS.desktop);
  });

  await t.test('resolves mobile preset', () => {
    const vp = resolveViewport({ viewportMode: 'mobile' });
    assert.deepEqual(vp, VIEWPORT_PRESETS.mobile);
  });

  await t.test('resolves custom within valid bounds', () => {
    const vp = resolveViewport({
      viewportMode: 'custom',
      viewportWidth: 1024,
      viewportHeight: 768
    });
    assert.equal(vp.width, 1024);
    assert.equal(vp.height, 768);
    assert.equal(vp.deviceScaleFactor, 1);
    assert.equal(vp.mobile, false);
  });

  await t.test('clamps custom viewport to min/max', () => {
    const minClamped = resolveViewport({
      viewportMode: 'custom',
      viewportWidth: 100,
      viewportHeight: 200
    });
    assert.equal(minClamped.width, 320);
    assert.equal(minClamped.height, 480);

    const maxClamped = resolveViewport({
      viewportMode: 'custom',
      viewportWidth: 5000,
      viewportHeight: 3000
    });
    assert.equal(maxClamped.width, 3840);
    assert.equal(maxClamped.height, 2160);
  });

  await t.test('handles invalid string dimensions gracefully', () => {
    const fallback = resolveViewport({
      viewportMode: 'custom',
      viewportWidth: 'invalid',
      viewportHeight: null
    });
    assert.equal(fallback.width, 1280);
    assert.equal(fallback.height, 800);
  });
});

// ─── 2. Result Merger Tests ─────────────────────────────────────────────────
test('result-merger.js — normalization and merging', async (t) => {
  const { scoreResult, confidenceFor, normalizeResult, mergeResults } = await import('./extension/core/result-merger.js');

  await t.test('scoreResult bounds and types', () => {
    assert.equal(scoreResult({ score: 85 }), 85);
    assert.equal(scoreResult({ score: -10 }), 0);
    assert.equal(scoreResult({ score: 150 }), 100);
    assert.equal(scoreResult(null), 0);
    assert.equal(scoreResult(undefined), 0);
    assert.equal(scoreResult({ score: 'NaN' }), 0);
    assert.equal(scoreResult({ score: '75' }), 75);
  });

  await t.test('normalizeResult default fields', () => {
    const norm = normalizeResult(null);
    assert.equal(norm.score, 0);
    assert.equal(norm.summary, '');
    assert.deepEqual(norm.issues, []);
    assert.deepEqual(norm.positives, []);
    assert.equal(norm.source, 'unknown');
  });

  await t.test('mergeResults with empty results', () => {
    const res = mergeResults([]);
    assert.equal(res.score, 0);
    assert.equal(res.source, 'none');
    assert.equal(res.confidence, 0);
  });

  await t.test('mergeResults combines scores and issues', () => {
    const res1 = {
      score: 80,
      summary: 'Good layout.',
      source: 'text',
      issues: [
        { element: 'button#cta', description: 'Low contrast', recommendation: 'Darken color', severity: 'moderate' }
      ],
      positives: ['Clean hierarchy']
    };
    const res2 = {
      score: 60,
      summary: 'Visual clutter.',
      source: 'vision',
      issues: [
        { element: 'button#cta', description: 'Low contrast', recommendation: 'Darken color', severity: 'critical' },
        { element: 'img.banner', description: 'Blurry banner', recommendation: 'Use svg', severity: 'minor' }
      ],
      positives: ['Good typography']
    };

    const merged = mergeResults([res1, res2]);
    assert.equal(merged.score, 70); // (80 + 60) / 2
    assert.equal(merged.issues.length, 2);

    // Verify duplicate issue took the stronger severity ('critical' over 'moderate')
    const ctaIssue = merged.issues.find(i => i.element === 'button#cta');
    assert.equal(ctaIssue.severity, 'critical');
    assert.deepEqual(ctaIssue.sources.sort(), ['text', 'vision']);
  });

  await t.test('mergeResults handles null/malformed issues gracefully', () => {
    try {
      const res = mergeResults([
        { score: 50, issues: [null, undefined, { description: 'Missing title' }] }
      ]);
      assert.ok(res);
    } catch (err) {
      assert.fail(`mergeResults crashed on null/undefined issue: ${err.message}`);
    }
  });
});

// ─── 3. Accessibility Checks Tests ──────────────────────────────────────────
test('accessibility.js — deterministic checks', async (t) => {
  const { runAccessibilityChecks } = await import('./extension/core/accessibility.js');

  await t.test('runs successfully on complete page data', () => {
    const pageData = {
      content: { images: [{ hasAlt: true }, { hasAlt: false, src: 'img.png' }] },
      structure: {
        headings: [{ level: 1, text: 'H1' }, { level: 2, text: 'H2' }],
        landmarks: [{ role: 'main' }, { role: 'navigation' }],
        forms: [{ fields: [{ type: 'text', label: 'Name' }, { type: 'text', label: '' }] }],
        formControls: [
          { selector: 'input[name="name"]', type: 'text', labelled: true, inForm: true },
          { selector: 'input[name="email"]', type: 'text', labelled: false, inForm: true }
        ]
      },
      accessibility: {
        contrast: {
          checked: 2,
          passed: 1,
          failed: 1,
          passRate: 50,
          failingPairs: [{ foreground: '#999999', background: '#ffffff', fontSize: 14, ratio: 2.85, required: 4.5, count: 1, selector: 'a.muted' }]
        },
        hasLangAttr: true,
        tabOrderIssues: [],
        focusIndicators: { totalFocusable: 5, withoutIndicatorCount: 0, withoutIndicator: [] },
        unlabeledInteractives: []
      },
      navigation: { skipLinks: true }
    };

    const res = runAccessibilityChecks(pageData);
    assert.equal(res.totalChecks, 10);
    assert.ok(res.score >= 0 && res.score <= 100);
    assert.ok(res.checks.length === 10);
  });

  await t.test('does not crash on null or empty pageData', () => {
    try {
      const resNull = runAccessibilityChecks(null);
      assert.ok(resNull);
    } catch (err) {
      assert.fail(`runAccessibilityChecks crashed on null: ${err.message}`);
    }

    try {
      const resEmpty = runAccessibilityChecks({});
      assert.ok(resEmpty);
    } catch (err) {
      assert.fail(`runAccessibilityChecks crashed on {}: ${err.message}`);
    }
  });
});

// ─── 5. Cost Calculator Tests ───────────────────────────────────────────────
test('cost-calculator.js — cost calculations', async (t) => {
  const { calculateCost, aggregateCosts } = await import('./extension/core/cost-calculator.js');

  await t.test('ollama local provider is always free', async () => {
    const cost = await calculateCost('llama3', 10000, 2000, 'ollama');
    assert.equal(cost.cost, 0);
    assert.equal(cost.isLocal, true);
  });

  await t.test('openai gpt-5.4 cost calculation', async () => {
    // gpt-5.4: $2/1M input, $8/1M output
    const cost = await calculateCost('gpt-5.4', 1_000_000, 1_000_000, 'openai');
    assert.equal(cost.cost, 10.0);
    assert.equal(cost.modelFound, true);
  });

  await t.test('aggregateCosts handles empty or null array safely', () => {
    try {
      const aggEmpty = aggregateCosts([]);
      assert.ok(aggEmpty);
      const aggNull = aggregateCosts(null);
      assert.ok(aggNull);
    } catch (err) {
      assert.fail(`aggregateCosts crashed on empty/null: ${err.message}`);
    }
  });
});

// ─── 6. Profiles Tests ──────────────────────────────────────────────────────
test('profiles.js — persona definitions', async (t) => {
  const { getProfile, getProfilesForDisplay, buildCustomSystemPrompt } = await import('./extension/core/profiles.js');

  await t.test('built-in profiles exist and have required fields', () => {
    const p1 = getProfile('first-time');
    assert.ok(p1);
    assert.ok(p1.systemPrompt);
    assert.ok(p1.name.en);

    const p2 = getProfile('power-user');
    assert.ok(p2);

    const p3 = getProfile('accessibility');
    assert.ok(p3);
  });

  await t.test('getProfilesForDisplay supports localization', () => {
    const en = getProfilesForDisplay('en');
    assert.equal(en[0].name, 'First-Time Visitor');

    const tr = getProfilesForDisplay('tr');
    assert.equal(tr[0].name, 'İlk Kez Gelen Ziyaretçi');
  });

  await t.test('buildCustomSystemPrompt handles empty attributes', () => {
    const prompt = buildCustomSystemPrompt({});
    assert.ok(prompt.includes('You are'));
  });
});

// ─── 7. Report Generator Tests ──────────────────────────────────────────────
test('report-generator.js — report formats', async (t) => {
  const { generateReport } = await import('./extension/core/report-generator.js');

  await t.test('generates interactive, markdown, and JSON outputs', () => {
    const sampleData = {
      url: 'https://example.com',
      title: 'Example',
      timestamp: Date.now(),
      model: 'gemma4:31b',
      mode: 'deep',
      provider: 'ollama',
      overallScore: 85,
      profileResults: {
        'first-time': {
          profile: { icon: '🆕', name: { en: 'First-Time' } },
          score: 85,
          evaluations: [
            {
              heuristicId: 'visibility-of-system-status',
              heuristicName: { en: 'Visibility' },
              score: 85,
              issues: [
                {
                  severity: 'minor',
                  priority: 'low',
                  fixEffort: 'easy',
                  description: 'Footer contrast slightly low',
                  recommendation: 'Increase footer text brightness',
                  userSummary: 'Footer text could be easier to read'
                }
              ],
              positives: ['Clean header']
            }
          ]
        }
      },
      accessibilityResults: {
        score: 90,
        checks: [{ id: 'alt-text', name: 'Alt Text', status: 'pass', message: 'All pass' }],
        wcagViolations: []
      },
      issues: [
        {
          severity: 'minor',
          priority: 'low',
          fixEffort: 'easy',
          description: 'Footer contrast slightly low',
          recommendation: 'Increase footer text brightness'
        }
      ]
    };

    const rep = generateReport(sampleData);
    assert.ok(rep.markdown);
    assert.ok(rep.markdown.includes('https://example.com'));
    assert.ok(rep.markdown.includes('Overall UX Score: 85/100'));
    assert.ok(rep.json);
    assert.equal(rep.json.overallScore, 85);
  });

  await t.test('generateReport does not crash on missing profileResults or null issues', () => {
    try {
      const rep = generateReport({
        url: 'https://example.com',
        timestamp: Date.now(),
        overallScore: 50,
        profileResults: null,
        issues: null
      });
      assert.ok(rep);
    } catch (err) {
      assert.fail(`generateReport crashed on null profiles/issues: ${err.message}`);
    }
  });
});

// ─── 8. Providers Tests ─────────────────────────────────────────────────────
test('providers.js — provider registry and request generation', async (t) => {
  const { PROVIDERS, getProvider } = await import('./extension/core/providers.js');

  const providerKeys = ['ollama', 'openai', 'nvidia', 'gemini', 'claude'];

  for (const key of providerKeys) {
    await t.test(`provider ${key} conforms to interface`, () => {
      const p = getProvider(key);
      assert.equal(p.id, key);
      assert.ok(p.name);
      assert.ok(p.defaultEndpoint);
      assert.equal(typeof p.buildRequest, 'function');
      assert.equal(typeof p.parseResponse, 'function');
    });

    await t.test(`provider ${key} buildRequest builds valid url and method`, () => {
      const p = getProvider(key);
      const req = p.buildRequest('Hello UX', 'test-model', {
        apiKey: 'test-key',
        systemPrompt: 'System instruction',
        maxTokens: 1000
      });
      assert.ok(req.url);
      assert.equal(req.method, 'POST');
      assert.ok(req.body);
    });
  }
});

// ─── 9. Provider Response Parsing Tests ──────────────────────────────────────
test('providers.js — parseResponse for all providers', async (t) => {
  const { PROVIDERS } = await import('./extension/core/providers.js');

  await t.test('ollama parseResponse handles valid and non-JSON string', () => {
    const valid = PROVIDERS.ollama.parseResponse({
      model: 'gemma4',
      response: '{"score": 90, "summary": "Great"}',
      prompt_eval_count: 50,
      eval_count: 30
    });
    assert.equal(valid.success, true);
    assert.equal(valid.result.score, 90);
    assert.equal(valid.meta.inputTokens, 50);

    const nonJson = PROVIDERS.ollama.parseResponse({
      model: 'gemma4',
      response: 'I am not JSON',
      prompt_eval_count: 10
    });
    assert.equal(nonJson.success, true);
    assert.equal(nonJson.result.raw, 'I am not JSON');
  });

  await t.test('openai parseResponse handles choices structure', () => {
    const valid = PROVIDERS.openai.parseResponse({
      model: 'gpt-5.4',
      choices: [{ message: { content: '{"score": 85}' } }],
      usage: { prompt_tokens: 100, completion_tokens: 40 }
    });
    assert.equal(valid.success, true);
    assert.equal(valid.result.score, 85);
    assert.equal(valid.meta.inputTokens, 100);
    assert.equal(valid.meta.outputTokens, 40);
  });

  await t.test('nvidia parseResponse handles choices structure', () => {
    const valid = PROVIDERS.nvidia.parseResponse({
      model: 'meta/llama-3.2-90b',
      choices: [{ message: { content: '{"score": 88}' } }],
      usage: { prompt_tokens: 120, completion_tokens: 60 }
    });
    assert.equal(valid.success, true);
    assert.equal(valid.result.score, 88);
  });

  await t.test('gemini parseResponse handles candidates and thinking tokens', () => {
    const valid = PROVIDERS.gemini.parseResponse({
      modelVersion: 'gemini-2.5-flash',
      candidates: [{ content: { parts: [{ text: '{"score": 92}' }] } }],
      usageMetadata: { promptTokenCount: 150, candidatesTokenCount: 50, thoughtsTokenCount: 20 }
    });
    assert.equal(valid.success, true);
    assert.equal(valid.result.score, 92);
    assert.equal(valid.meta.inputTokens, 150);
    assert.equal(valid.meta.outputTokens, 70); // 50 + 20
    assert.equal(valid.meta.thinkingTokens, 20);
  });

  await t.test('claude parseResponse handles content blocks', () => {
    const valid = PROVIDERS.claude.parseResponse({
      model: 'claude-sonnet-4-6',
      content: [{ text: '{"score": 95}' }],
      usage: { input_tokens: 200, output_tokens: 80 }
    });
    assert.equal(valid.success, true);
    assert.equal(valid.result.score, 95);
    assert.equal(valid.meta.inputTokens, 200);
  });
});

// ─── 10. Analyzer Orchestrator Tests (v2 Deterministic QA) ────────────────────
test('analyzer.js — deterministic v2 pipeline', async (t) => {
  const { Analyzer } = await import('./extension/core/analyzer.js');

  await t.test('analyzer runs 100% deterministically without any model calls', async () => {
    const analyzer = new Analyzer();

    const samplePageData = {
      meta: { title: 'Sample Product Page', lang: 'en' },
      structure: {
        headings: [{ level: 1, text: 'Sample Product Page' }],
        landmarks: [{ role: 'main' }],
        forms: []
      },
      content: { images: [{ src: 'hero.jpg', hasAlt: true }] },
      accessibility: {
        hasLangAttr: true,
        focusIndicators: {
          totalFocusable: 5,
          withoutIndicatorCount: 2,
          withoutIndicator: ['.hero__cta', 'a.nav-link']
        },
        contrastResults: [
          { fg: '#999999', bg: '#ffffff', ratio: 2.85, passes: false }
        ],
        unlabeledInteractives: [],
        tabOrderIssues: []
      },
      navigation: { skipLinks: false }
    };

    const report1 = await analyzer.analyze({
      url: 'https://example.com/product',
      title: 'Sample Product Page',
      pageData: samplePageData,
      screenshot: null,
      timestamp: 1728384000000
    });

    // Byte-identical re-run check (§9 Acceptance Criteria)
    const report2 = await analyzer.analyze({
      url: 'https://example.com/product',
      title: 'Sample Product Page',
      pageData: samplePageData,
      screenshot: null,
      timestamp: 1728384000000
    });

    assert.ok(report1);
    assert.equal(report1.html, report2.html, 'A re-run on unchanged page must produce byte-identical results');
    assert.equal(report1.json.overallScore, report2.json.overallScore);
    assert.equal(report1.accessibilityScore, 49, 'Focus visible failure must cap score at 49');
    assert.equal(report1.accessibilityResults.capped, true);
  });

  await t.test('focus-indicator FAIL is the first finding and caps the score at 49', async () => {
    const analyzer = new Analyzer();

    const report = await analyzer.analyze({
      url: 'https://example.com/product',
      pageData: {
        meta: { lang: 'en' },
        structure: { headings: [{ level: 1 }], landmarks: [{ role: 'main' }] },
        content: { images: [] },
        accessibility: {
          hasLangAttr: true,
          focusIndicators: {
            totalFocusable: 4,
            withoutIndicatorCount: 1,
            withoutIndicator: ['button.apply-now']
          }
        },
        navigation: { skipLinks: false }
      }
    });

    assert.equal(report.accessibilityScore, 49);
    assert.ok(report.issues.length >= 1);
    assert.equal(report.issues[0].checkId, 'focus-visible');
    assert.equal(report.issues[0].severity, 'critical');
    assert.equal(report.issues[0].selector, 'button.apply-now');
  });

  await t.test('3.3.4 explicitly renders as not assessed — requires journey scope', async () => {
    const analyzer = new Analyzer();

    const report = await analyzer.analyze({
      url: 'https://example.com/product',
      pageData: {
        meta: { lang: 'en' },
        structure: { headings: [{ level: 1 }], landmarks: [{ role: 'main' }] },
        content: { images: [] },
        accessibility: { hasLangAttr: true }
      }
    });

    const ep = report.issues.find(i => i.checkId === 'error-prevention-334');
    assert.ok(ep, 'WCAG 3.3.4 must be surfaced as a finding');
    assert.equal(ep.isScopeGap, true);
    assert.equal(ep.severity, 'not_assessed');
    assert.ok(ep.title.includes('Error prevention (WCAG 3.3.4) was not checked'));
    assert.ok(report.html.includes('Not assessed'));
    assert.ok(report.html.includes('scope gap'));
  });

  await t.test('validator drops catch-all selectors to rejected', async () => {
    const analyzer = new Analyzer();

    const report = await analyzer.analyze({
      url: 'https://test.local',
      pageData: {
        meta: {}, // Missing lang -> selector is 'html' (catch-all)
        structure: { headings: [{ level: 1 }], landmarks: [] }, // No main -> selector 'main'
        content: { images: [] },
        accessibility: {}
      }
    });

    // Catch-all selectors 'html' and 'main' should be rejected into report.rejected
    assert.ok(report.rejected.length >= 1);
    assert.ok(report.rejected.some(r => r.selector === 'html'));
  });
});

// ─── 11. Enigma UX v2 Deliverables & Acceptance Criteria ──────────────────────
test('Enigma UX v2 deliverables and acceptance criteria', async (t) => {
  const { generateReport, generateHTMLReport, formatFindingMarkdown } = await import('./extension/core/report-generator.js');
  const { findAccessibleContrastColor } = await import('./extension/core/accessibility.js');

  await t.test('contrast finding shows measured ratio, required ratio, computed after-fix hex with swatches', () => {
    const fix = findAccessibleContrastColor('#999999', '#ffffff', 4.5);
    assert.ok(fix.ratio >= 4.5, 'Computed fix must meet 4.5:1 ratio');
    assert.ok(fix.hex.startsWith('#'));

    const html = generateHTMLReport({
      url: 'https://test.local',
      accessibilityResults: { score: 65, checks: [] },
      issues: [
        {
          id: 'f1',
          checkId: 'color-contrast',
          severity: 'serious',
          criterion: '1.4.3 Colour Contrast · AA',
          title: 'Helper text is too light against white',
          plain: 'The grey sits too close to the background.',
          selector: '.helper-text',
          gauge: {
            fg: '#999999',
            bg: '#ffffff',
            fixFg: fix.hex,
            measuredVal: '2.85 : 1',
            requiredVal: '4.50 : 1',
            afterFixVal: `${fix.ratio} : 1`
          }
        }
      ]
    });

    assert.ok(html.includes('class="sw" style="background:#999999"'));
    assert.ok(html.includes('class="sw" style="background:#ffffff"'));
    assert.ok(html.includes(`class="sw" style="background:${fix.hex}"`));
    assert.ok(html.includes('2.85 : 1'));
    assert.ok(html.includes('4.50 : 1'));
    assert.ok(html.includes('MEASURED'));
    assert.ok(html.includes('REQUIRED'));
    assert.ok(html.includes('AFTER FIX'));
  });

  await t.test('zero .sk placeholders in HTML output and markers only placed with real geometry', () => {
    const html = generateHTMLReport({
      url: 'https://test.local',
      screenshot: 'data:image/jpeg;base64,mockfullscreenshot',
      accessibilityResults: { score: 70, checks: [] },
      issues: [
        {
          id: 'f1',
          severity: 'critical',
          title: 'CTA issue',
          box: { x: 100, y: 200, w: 120, h: 40 }
        },
        {
          id: 'f2',
          severity: 'serious',
          title: 'No geometry issue',
          box: null
        }
      ]
    });

    assert.equal(html.includes('<div class="sk"'), false, 'Zero .sk wireframes in generated HTML');
    assert.ok(html.includes('top:200px;left:100px'), 'Pin placed for finding with geometry');
    assert.ok(!html.includes('top:null'), 'No synthesised pin for finding without geometry');
  });

  await t.test('formatFindingMarkdown generates pasteable Jira tickets', () => {
    const md = formatFindingMarkdown({
      title: 'Focus outlines are switched off in CSS',
      severity: 'critical',
      criterion: 'WCAG 2.4.7 Focus Visible · AA',
      selector: 'a, button, [tabindex]',
      measured: 'none (outline:none in CSS)',
      required: 'Visible indicator on every focusable element',
      afterFix: 'outline: 2px solid #2563eb; outline-offset: 2px',
      whatDesignerDoes: 'Put a visible focus style back on every interactive element.'
    }, 1);

    assert.ok(md.includes('### [CRITICAL] Focus outlines are switched off in CSS'));
    assert.ok(md.includes('- **Criterion:** WCAG 2.4.7 Focus Visible · AA'));
    assert.ok(md.includes('- **Selector:** `a, button, [tabindex]`'));
    assert.ok(md.includes('- **Measured:** none (outline:none in CSS)'));
    assert.ok(md.includes('- **Required:** Visible indicator on every focusable element'));
    assert.ok(md.includes('- **After Fix:** outline: 2px solid #2563eb; outline-offset: 2px'));
    assert.ok(md.includes('- **What the designer does:** Put a visible focus style back on every interactive element.'));
  });

  await t.test('JSON round-trips: HTML report regenerates from result object alone', () => {
    const originalReport = generateReport({
      url: 'https://test.local/roundtrip',
      title: 'Roundtrip Test',
      timestamp: 1728384000000,
      accessibilityResults: {
        score: 49,
        capped: true,
        cappedBy: ['focus-visible'],
        checks: [
          { id: 'focus-visible', name: 'Focus Indicators', result: 'fail', severity: 'critical', measured: 'none', required: 'all' },
          { id: 'image-alt', name: 'Image Alt Text', result: 'pass', severity: null, measured: '100%', required: '100%' }
        ]
      },
      issues: [
        {
          id: 'f1',
          checkId: 'focus-visible',
          severity: 'critical',
          title: 'Focus outlines switched off',
          plain: 'Tabbing blind',
          selector: 'button.primary'
        }
      ]
    });

    const json = originalReport.json;
    assert.equal(json.schemaVersion, '2.0.0');
    assert.equal(json.overallScore, 49);

    // Regenerate HTML from JSON alone
    const regeneratedHtml = generateHTMLReport({
      ...json,
      accessibilityResults: json.accessibility,
      issues: json.findings
    });

    assert.ok(regeneratedHtml.includes('ACCESSIBILITY — WCAG 2.2 AA'));
    assert.ok(regeneratedHtml.includes('49<small>/100</small>'));
    assert.ok(regeneratedHtml.includes('Focus outlines switched off'));
  });
});

// ─── 12. Phase 2: Design Token Conformance (§4 & §9) ──────────────────────────
test('Phase 2 — Design Token Conformance acceptance criteria', async (t) => {
  const {
    analyzeTokenConformance,
    deltaE76,
    normalizeColor,
    normalizeLengthPx,
    findNearestColorToken,
    findNearestScalarToken
  } = await import('./extension/core/tokens.js');
  const { SAMPLE_TOKENS } = await import('./extension/core/sample-tokens.js');
  const { Analyzer } = await import('./extension/core/analyzer.js');
  const { generateHTMLReport, generateJSON } = await import('./extension/core/report-generator.js');

  await t.test('matching is on resolved VALUE, not token name', () => {
    // #ffffff has multiple aliases in sample-tokens.json (primary/white, primary/text-white, etc.)
    // Resolving by value must confirm it is on-token regardless of name
    const whiteHex = normalizeColor('#ffffff');
    assert.equal(whiteHex, '#ffffff');
    assert.ok(SAMPLE_TOKENS.allowedValues.color.includes('#ffffff'));

    // Test with sample page using canonical values with various selector contexts
    const result = analyzeTokenConformance({
      tokens: {
        colors: [
          { value: '#ffffff', selector: 'header.navbar' },
          { value: '#0f172a', selector: 'h1.title' },
          { value: '#2563eb', selector: 'button.cta' }
        ],
        fontSizes: [
          { value: 14, selector: 'p.body' },
          { value: 24, selector: 'h1.title' }
        ],
        spacing: [
          { value: 16, selector: 'div.card' }
        ],
        radii: [
          { value: 4, selector: 'button.cta' }
        ],
        fontFamilies: [
          { value: 'Inter', selector: 'body' }
        ]
      }
    });

    assert.equal(result.inventory.colors.offToken, 0);
    assert.equal(result.inventory.fontSizes.offToken, 0);
    assert.equal(result.inventory.spacing.offToken, 0);
    assert.equal(result.inventory.radii.offToken, 0);
    assert.equal(result.inventory.fontFamilies.offToken, 0);
    assert.equal(result.score, 100);
  });

  await t.test('inventory renders with counts and example selectors', () => {
    const result = analyzeTokenConformance({
      tokens: {
        colors: [
          { value: '#ffffff', selector: '.card' },
          { value: '#0f172a', selector: '.text' },
          { value: '#123456', selector: '.off-color' } // off-token
        ],
        fontSizes: [
          { value: 14, selector: '.body' },
          { value: 15, selector: '.nudged' } // off-scale
        ],
        spacing: [
          { value: 16, selector: '.pad' },
          { value: 18, selector: '.off-space' } // off-token
        ],
        radii: [
          { value: 4, selector: '.btn' },
          { value: 5, selector: '.off-rad' } // off-token
        ]
      }
    });

    assert.equal(result.inventory.colors.total, 3);
    assert.equal(result.inventory.colors.onToken, 2);
    assert.equal(result.inventory.colors.offToken, 1);
    assert.ok(result.inventory.colors.topSwatches.length > 0);

    assert.equal(result.inventory.fontSizes.total, 2);
    assert.equal(result.inventory.fontSizes.offToken, 1);
    assert.deepEqual(result.inventory.fontSizes.offScale, [15]);

    assert.equal(result.inventory.spacing.total, 2);
    assert.equal(result.inventory.spacing.offToken, 1);

    assert.equal(result.inventory.radii.total, 2);
    assert.equal(result.inventory.radii.offToken, 1);

    // Verify HTML output contains inventory layout (.inv .b)
    const html = generateHTMLReport({
      title: 'Token Inventory Test',
      tokenResults: result
    });
    assert.ok(html.includes('class="inv"'));
    assert.ok(html.includes('distinct colours in use'));
    assert.ok(html.includes('font sizes in use'));
    assert.ok(html.includes('swatches'));
  });

  await t.test('conformance percentages print per property with on/off-token counts', () => {
    const result = analyzeTokenConformance({
      tokens: {
        colors: [
          { value: '#ffffff' },
          { value: '#0f172a' },
          { value: '#2563eb' },
          { value: '#94a3b8' },
          { value: '#222222' } // 4 on, 1 off = 80%
        ],
        fontSizes: [
          { value: 12 },
          { value: 14 },
          { value: 16 },
          { value: 17 } // 3 on, 1 off = 75%
        ]
      }
    });

    const colRow = result.diff.find(r => r.property === 'Colour');
    assert.equal(colRow.onToken, 4);
    assert.equal(colRow.offToken, 1);
    assert.equal(colRow.percent, 80);

    const fzRow = result.diff.find(r => r.property === 'Font size');
    assert.equal(fzRow.onToken, 3);
    assert.equal(fzRow.offToken, 1);
    assert.equal(fzRow.percent, 75);

    const html = generateHTMLReport({
      title: 'Diff Table Test',
      tokenResults: result
    });
    assert.ok(html.includes('<th>Property</th><th class="num">On-token</th><th class="num">Off-token</th>'));
    assert.ok(html.includes('<td>Colour</td>'));
    assert.ok(html.includes('<td>Font size</td>'));
  });

  await t.test('severity escalation: serious if within 2px or Delta E <= 5 (eyeballed nudge)', () => {
    // 15px is 1px away from 14px or 16px (<= 2px) -> serious
    const fzSerious = findNearestScalarToken(15, SAMPLE_TOKENS.allowedValues.fontSize);
    assert.equal(fzSerious.delta, 1);

    // 27px is 3px away from 24px and 5px from 32px (> 2px) -> moderate
    const fzModerate = findNearestScalarToken(27, SAMPLE_TOKENS.allowedValues.fontSize);
    assert.equal(fzModerate.delta, 3);

    // Color: #2664ea is very close to primary/action-primary #2563eb
    const dE = deltaE76('#2664ea', '#2563eb');
    assert.ok(dE <= 5, `Expected Delta E <= 5, got ${dE}`);

    // Off-token evaluation
    const res = analyzeTokenConformance({
      tokens: {
        fontSizes: [
          { value: 15, selector: '.hero-sh' } // 1px nudge -> serious
        ],
        colors: [
          { value: '#2664ea', selector: '.nudged-btn' } // Delta E <= 5 -> serious
        ]
      }
    });

    const fzFinding = res.findings.find(f => f.checkId === 'token-fontsize');
    assert.ok(fzFinding, 'Expected font size finding');
    assert.equal(fzFinding.severity, 'serious');

    const colFinding = res.findings.find(f => f.checkId === 'token-color');
    assert.ok(colFinding, 'Expected color finding');
    assert.equal(colFinding.severity, 'serious');
  });

  await t.test('no _knownLibraryDefects entry is reported as a page failure', () => {
    // General line-height conformance is excluded from diff table.
    const res = analyzeTokenConformance({
      tokens: {
        lineHeights: [
          { value: 16 },
          { value: 20 },
          { value: 24 }
        ]
      }
    });

    // diff table must not have line-height
    assert.equal(res.diff.find(r => r.property === 'Line height'), undefined);

    // Caveats note must be attached
    assert.ok(res.caveats.some(c => c.includes('Line-height conformance is excluded')));
  });

  await t.test('line-height: 100 on a page is a genuine failure', () => {
    const res = analyzeTokenConformance({
      tokens: {
        lineHeights: [
          { value: 100, selector: '.faulty-banner' }
        ]
      }
    });

    const defectFinding = res.findings.find(f => f.checkId === 'token-lineheight-100');
    assert.ok(defectFinding, 'Expected line-height: 100 defect finding');
    assert.equal(defectFinding.severity, 'serious');
    assert.ok(defectFinding.plain.includes('line-height: 100'));
  });

  await t.test('end-to-end Analyzer integration with Token Conformance', async () => {
    const analyzer = new Analyzer();
    const report = await analyzer.analyze({
      url: 'https://example.com/test',
      title: 'Full Pipeline Token Test',
      pageData: {
        tokens: {
          colors: [
            { value: '#0f172a', selector: 'p' },
            { value: '#ffffff', selector: 'div' },
            { value: '#2664ea', selector: 'button' } // off-token
          ],
          fontSizes: [
            { value: 14, selector: 'p' },
            { value: 15, selector: 'h3' } // off-scale
          ]
        }
      }
    });

    assert.ok(report.tokenResults, 'Expected tokenResults in report');
    assert.ok(report.modules.includes('tokens'));
    assert.ok(report.html.includes('TOKEN CONFORMANCE'));
    assert.ok(report.html.includes('Token conformance</h2>'));
    assert.ok(report.html.includes('computed style vs token set'));
    assert.equal(report.json.modules.includes('tokens'), true);
  });
});

// ─── 13. Phase 3: Custom Rule Book (§5 & §9) ──────────────────────────────────
test('Phase 3 — Custom Rule Book acceptance criteria', async (t) => {
  const { runRuleBookChecks } = await import('./extension/core/rule-book.js');
  const { Analyzer } = await import('./extension/core/analyzer.js');
  const { generateHTMLReport, generateJSON } = await import('./extension/core/report-generator.js');

  await t.test('all 20 rules implemented and returned in evaluation', () => {
    const res = runRuleBookChecks({});
    assert.equal(res.totalRules, 20);
    assert.equal(res.rules.length, 20);
    for (let i = 1; i <= 20; i++) {
      assert.ok(res.rules.some(r => r.id === `R${i}`), `Expected rule R${i} to be present`);
    }
  });

  await t.test('rules requiring absent element report n/a, never fail (§5.1)', () => {
    // Blank marketing page with no drawers, toasts, loaders, or forms
    const res = runRuleBookChecks({
      overlays: [],
      errorRegions: [],
      asyncRegions: [],
      forms: [],
      interactive: [{ selector: '.btn', tag: 'button', style: { bg: '#2563eb' }, box: { x: 50, y: 120, w: 120, h: 44 } }]
    });

    const naRuleIds = ['R4', 'R5', 'R6', 'R7', 'R8', 'R9', 'R10', 'R12', 'R13', 'R14', 'R15', 'R16'];
    for (const id of naRuleIds) {
      const rule = res.rules.find(r => r.id === id);
      assert.ok(rule, `Rule ${id} missing`);
      assert.equal(rule.result, 'n/a', `Rule ${id} should be n/a when element is absent, got ${rule.result}`);
      assert.ok(rule.reasonIfNa, `Rule ${id} should provide reasonIfNa`);
    }
  });

  await t.test('provenance reads rule — Custom Rule Book with rule number (§5.2)', () => {
    // Page with 3 primary buttons violating R2
    const res = runRuleBookChecks({
      interactive: [
        { selector: '#cta-1', tag: 'button', style: { bg: '#2563eb' }, box: { x: 10, y: 100, w: 100, h: 40 } },
        { selector: '#cta-2', tag: 'button', style: { bg: '#2563eb' }, box: { x: 10, y: 200, w: 100, h: 40 } },
        { selector: '#cta-3', tag: 'button', style: { bg: '#2563eb' }, box: { x: 10, y: 300, w: 100, h: 40 } }
      ]
    });

    const r2Finding = res.findings.find(f => f.checkId === 'rule-R2');
    assert.ok(r2Finding, 'Expected R2 finding');
    assert.equal(r2Finding.provenance, 'rule — Custom Rule Book R2');
    assert.equal(r2Finding.severity, 'critical');
    assert.ok(!r2Finding.provenance.includes('axe-core'), 'Must never carry axe-core provenance');
  });

  await t.test('R20 states that dark pattern coverage is partial and detects urgency countdown', () => {
    const resClean = runRuleBookChecks({ bodyText: 'Sign up for an account with transparent pricing.' });
    const r20Rule = resClean.rules.find(r => r.id === 'R20');
    assert.ok(r20Rule.name.includes('partial — 2 of 13 detectable'));

    // Trigger fake urgency countdown
    const resUrgency = runRuleBookChecks({ bodyText: 'Hurry, offer expires in 00:15:00!' });
    const r20Urgency = resUrgency.rules.find(r => r.id === 'R20');
    assert.equal(r20Urgency.result, 'fail');
    const f20 = resUrgency.findings.find(f => f.checkId === 'rule-R20');
    assert.ok(f20, 'Expected R20 finding on urgency countdown');
    assert.equal(f20.severity, 'critical');
  });

  await t.test('R1 detects icon buttons below 40x40 tap target', () => {
    const res = runRuleBookChecks({
      interactive: [
        {
          selector: '.info-icon',
          tag: 'button',
          label: '',
          box: { x: 100, y: 50, w: 24, h: 24 }
        }
      ]
    });

    const r1 = res.rules.find(r => r.id === 'R1');
    assert.equal(r1.result, 'fail');
    assert.equal(r1.severity, 'serious');
    const f1 = res.findings.find(f => f.checkId === 'rule-R1');
    assert.ok(f1);
    assert.equal(f1.severity, 'serious');
    assert.ok(f1.measured.includes('24 × 24'));
    assert.equal(f1.required, '40 × 40');
  });

  await t.test('R13 checks Save & Exit CTA on forms and reports serious failure when absent', () => {
    const res = runRuleBookChecks({
      forms: [
        {
          selector: 'form#signup-app',
          fields: [
            { name: 'name', type: 'text' },
            { name: 'email', type: 'email' },
            { name: 'company', type: 'text' }
          ]
        }
      ],
      interactive: [
        { selector: '#submit', tag: 'button', label: 'Submit', style: { bg: '#2563eb' }, box: { x: 50, y: 400, w: 120, h: 44 } }
      ]
    });

    const r13 = res.rules.find(r => r.id === 'R13');
    assert.equal(r13.result, 'fail');
    const f13 = res.findings.find(f => f.checkId === 'rule-R13');
    assert.ok(f13);
    assert.equal(f13.severity, 'serious');
  });

  await t.test('end-to-end integration: 3 modules, 3 scores, no composite', async () => {
    const analyzer = new Analyzer();
    const report = await analyzer.analyze({
      url: 'https://example.com/product',
      title: 'Sample Product Complete Audit',
      pageData: {
        tokens: {
          colors: [{ value: '#0f172a' }, { value: '#ffffff' }],
          fontSizes: [{ value: 14 }, { value: 16 }]
        },
        interactive: [
          { selector: '.cta-1', tag: 'button', style: { bg: '#2563eb' }, box: { x: 100, y: 150, w: 140, h: 48 } },
          { selector: '.info-btn', tag: 'button', label: '', box: { x: 20, y: 30, w: 24, h: 24 } }
        ]
      }
    });

    // Check modules
    assert.deepEqual(report.modules, ['accessibility', 'tokens', 'rule book']);
    assert.ok(report.accessibilityResults);
    assert.ok(report.tokenResults);
    assert.ok(report.ruleBookResults);

    // Verify HTML deliverable contains all three module cards
    assert.ok(report.html.includes('ACCESSIBILITY — WCAG 2.2 AA'));
    assert.ok(report.html.includes('TOKEN CONFORMANCE'));
    assert.ok(report.html.includes('CUSTOM RULE BOOK'));

    // Verify HTML deliverable contains 20 rules table
    assert.ok(report.html.includes('Custom Rule Book — 20 rules'));
    assert.ok(report.html.includes('R1'));
    assert.ok(report.html.includes('R20'));

    // Verify JSON export structure
    assert.equal(report.json.modules.length, 3);
    assert.ok(report.json.scores.accessibility);
    assert.ok(report.json.scores.tokenConformance != null);
    assert.ok(report.json.scores.ruleBook != null);
    assert.equal(report.json.ruleBook.totalRules, 20);
  });
});

// ─── 14. Screenshots & Geometry Pipeline (§6) and Exports (§7) ───────────────
test('Screenshots, Geometry Pipeline & Exports acceptance criteria (§6, §7 & §9)', async (t) => {
  const { generateReport, generateHTMLReport, generateJSON, formatFindingMarkdown } = await import('./extension/core/report-generator.js');
  const { captureScreenshot, captureFullPageCDP } = await import('./extension/core/screenshot.js');

  await t.test('no .sk div appears anywhere in the output HTML (§6.2 & §9)', () => {
    const report = generateReport({
      url: 'https://test.local',
      title: 'No .sk test',
      accessibilityResults: { score: 100, checks: [] },
      issues: [
        { id: 'f1', title: 'Issue 1', severity: 'serious', selector: '.btn', measured: 'fail', required: 'pass' }
      ]
    });

    assert.ok(!report.html.includes('class="sk"'), 'Must contain zero .sk divs in HTML');
    assert.ok(!report.html.includes('class=\'sk\''), 'Must contain zero .sk divs in HTML');
    assert.ok(!report.html.includes('<div class="sk"'), 'Must contain zero .sk divs in HTML');
  });

  await t.test('page map pins are positioned from element bounding boxes and findings with no box get no marker (§6.3)', () => {
    const report = generateReport({
      url: 'https://test.local',
      title: 'Pin test',
      accessibilityResults: { score: 49, capped: true, checks: [] },
      issues: [
        {
          id: 'f1',
          title: 'Has Box',
          severity: 'critical',
          selector: '.hero__cta',
          evidence: { box: { x: 80, y: 260, w: 200, h: 52 } }
        },
        {
          id: 'f2',
          title: 'No Box Finding',
          severity: 'moderate',
          selector: '.header'
          // No box provided
        }
      ]
    });

    // f1 should have a pin at top:260px;left:80px
    assert.ok(report.html.includes('style="top:260px;left:80px" href="#f1"'), 'Expected pin for f1 with box');
    // f2 must NOT have a pin
    assert.ok(!report.html.includes('href="#f2"'), 'Finding with no geometry must get NO marker on page map');
  });

  await t.test('JSON round-trips: HTML report regenerates from JSON export object alone (§7.1 & §9)', () => {
    const initialReport = generateReport({
      url: 'https://example.com/product',
      title: 'Sample Product Roundtrip',
      timestamp: 1728384000000,
      viewport: 'Desktop 1440×900',
      accessibilityResults: {
        score: 49,
        capped: true,
        cappedBy: ['focus-visible'],
        passCount: 5,
        warnCount: 3,
        failCount: 1,
        totalChecks: 9,
        checks: [
          { id: 'focus-visible', name: 'Focus indicators', result: 'fail', severity: 'critical', measured: 'none', required: 'all' },
          { id: 'contrast', name: 'Color contrast', result: 'warn', severity: 'serious', measured: '2.85:1', required: '4.5:1' }
        ]
      },
      tokenResults: {
        score: 70,
        inventory: {
          colors: { total: 23, onToken: 16, offToken: 7, topSwatches: ['#2563eb'] },
          fontSizes: { total: 11, onToken: 7, offToken: 4, offScale: [15, 17, 22, 26] },
          spacing: { total: 9, onToken: 7, offToken: 2 },
          radii: { total: 6, onToken: 4, offToken: 2 }
        },
        diff: [
          { property: 'Colour', onToken: 16, offToken: 7, percent: 70 },
          { property: 'Font size', onToken: 7, offToken: 4, percent: 64 }
        ],
        findings: []
      },
      ruleBookResults: {
        score: '14/18',
        scoreRatio: 78,
        passCount: 14,
        failCount: 4,
        naCount: 2,
        applicableCount: 18,
        hasCriticalFailure: true,
        rules: [
          { id: 'R1', num: 'R1', name: 'Icons min 40x40', measured: '24x24', required: '40x40', result: 'fail', severity: 'serious' },
          { id: 'R2', num: 'R2', name: 'No more than one primary CTA', measured: '3', required: '1', result: 'fail', severity: 'critical' }
        ],
        findings: []
      },
      issues: [
        {
          id: 'f1',
          title: 'Focus outlines switched off',
          severity: 'critical',
          criterion: 'WCAG 2.4.7 Focus Visible · AA',
          selector: '.hero__cta',
          measured: 'none',
          required: 'all',
          afterFix: 'outline: 2px solid #2563eb'
        }
      ],
      rejected: [
        { id: 'candidate-1', selector: 'body', reason: 'catch-all selector' }
      ]
    });

    const jsonExport = initialReport.json;
    assert.equal(jsonExport.schemaVersion, '2.0.0');
    assert.equal(jsonExport.version, '2.0.0');

    // Regenerate HTML directly from the JSON export object without any extra mapping
    const roundTrippedHtml = generateHTMLReport(jsonExport);

    assert.ok(roundTrippedHtml.includes('ACCESSIBILITY — WCAG 2.2 AA'));
    assert.ok(roundTrippedHtml.includes('49<small>/100</small>'));
    assert.ok(roundTrippedHtml.includes('TOKEN CONFORMANCE'));
    assert.ok(roundTrippedHtml.includes('70<small>%</small>'));
    assert.ok(roundTrippedHtml.includes('CUSTOM RULE BOOK'));
    assert.ok(roundTrippedHtml.includes('14<small>/18</small>'));
    assert.ok(roundTrippedHtml.includes('Focus outlines switched off'));
    assert.ok(roundTrippedHtml.includes('Filtered out before you saw them'));
    assert.ok(roundTrippedHtml.includes('catch-all selector'));
  });

  await t.test('report size budget is under 8MB and size is tracked (§6.5 & §9)', () => {
    const report = generateReport({
      url: 'https://test.local',
      title: 'Size budget test',
      accessibilityResults: { score: 80, checks: [] },
      issues: []
    });

    assert.ok(typeof report.htmlSizeBytes === 'number');
    assert.ok(report.htmlSizeBytes < 8 * 1024 * 1024, `Report size ${report.htmlSizeBytes} exceeds 8MB`);
  });

  await t.test('captureFullPageCDP handles non-browser environment safely', async () => {
    // In Node.js environment without chrome.debugger, should return null safely without throwing
    const res = await captureFullPageCDP(123);
    assert.equal(res, null);
  });
});



