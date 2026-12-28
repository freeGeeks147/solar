'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { redirectList, hubHref, redirectHtml } = require('../src/redirects');

const discoms = [
  { id: 'ugvcl', slug: 'ugvcl-bill-calculator', tariffGroup: 'gujarat-state' },
  { id: 'torrent-surat', slug: 'torrent-power-surat-bill-calculator', tariffGroup: 'torrent-surat' }
];
const list = redirectList({
  sizes: [1, 3],
  oldPricePage: (kw) => `${kw}kw-solar-system-price-in-india.html`,
  oldGenPage: (kw) => `${kw}kw-solar-panel-generation-per-day.html`,
  genHub: 'solar-panel-generation-per-day.html',
  gujaratBill: 'gujarat-electricity-bill-calculator.html',
  discoms
});

test('every merged page gets a redirect; Torrent pages keep their own', () => {
  assert.deepStrictEqual(list.map((r) => r.file), [
    '1kw-solar-system-price-in-india.html', '3kw-solar-system-price-in-india.html',
    '1kw-solar-panel-generation-per-day.html', '3kw-solar-panel-generation-per-day.html',
    'ugvcl-bill-calculator.html'
  ]);
});

test('hub links carry the choice and land on the calculator', () => {
  assert.strictEqual(hubHref('index.html', { kw: 3 }), './?kw=3#calculator');
  assert.strictEqual(hubHref('gujarat-electricity-bill-calculator.html', { discom: 'ugvcl' }), 'gujarat-electricity-bill-calculator.html?discom=ugvcl#calculator');
});

test('redirect page names the hub as canonical and redirects at once', () => {
  const html = redirectHtml(list[1], 'en', 'https://example.com/');
  assert.match(html, /<link rel="canonical" href="https:\/\/example.com\/">/);
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\.\/\?kw=3#calculator">/);
  assert.match(html, /location\.replace/);
  assert.doesNotMatch(html, /noindex/);
});
