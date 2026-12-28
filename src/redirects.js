'use strict';
const { esc } = require('./util');

/*
 * Pages that were merged into a hub. GitHub Pages cannot send a server 301, so each old
 * address gets a tiny page that redirects at once (meta refresh plus JavaScript) and names
 * the hub as canonical. Search engines treat an instant meta refresh as a permanent
 * redirect. The query the visitor arrived with is kept, so old shared links still prefill
 * the calculator. Redirect pages are left out of the sitemap.
 *
 * Each entry: { file, target, params } where target is the hub file ('index.html' for the
 * home page) and params are added to the query (the visitor's own query wins).
 */
function redirectList({ sizes, oldPricePage, oldGenPage, genHub, gujaratBill, discoms }) {
  return [
    ...sizes.map((kw) => ({ file: oldPricePage(kw), target: 'index.html', params: { kw } })),
    ...sizes.map((kw) => ({ file: oldGenPage(kw), target: genHub, params: { kw } })),
    ...discoms.filter((d) => d.tariffGroup === 'gujarat-state')
      .map((d) => ({ file: `${d.slug}.html`, target: gujaratBill, params: { discom: d.id } }))
  ];
}

// Relative link from a page in the same folder to the hub, with its query and the calculator anchor.
function hubHref(target, params) {
  const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  return `${target === 'index.html' ? './' : target}${q ? `?${q}` : ''}#calculator`;
}

function redirectHtml(r, lang, absTarget) {
  const href = hubHref(r.target, r.params);
  const base = r.target === 'index.html' ? './' : r.target;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${lang === 'hi' ? 'यह पेज नई जगह पर है' : 'This page has moved'}</title>
<link rel="canonical" href="${esc(absTarget)}">
<meta http-equiv="refresh" content="0; url=${esc(href)}">
<script>(function(){var q=new URLSearchParams(location.search),d=${JSON.stringify(Object.fromEntries(Object.entries(r.params).map(([k, v]) => [k, String(v)])))};for(var k in d)if(!q.has(k))q.set(k,d[k]);location.replace(${JSON.stringify(base)}+'?'+q.toString()+(location.hash||'#calculator'));})();</script>
</head>
<body><p><a href="${esc(href)}">${lang === 'hi' ? 'नए पेज पर जाएँ' : 'Go to the new page'}</a></p></body>
</html>
`;
}

module.exports = { redirectList, hubHref, redirectHtml };
