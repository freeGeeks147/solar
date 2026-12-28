'use strict';
const { esc, inr, num, t, range, yearsText, MONTHS, icon } = require('./util');
const { hubHref } = require('./redirects');

/*
 * All-India solar pages: the home page (price for every size) and the generation page
 * (units per day for every size). They replace the old one-page-per-size pages.
 * ctx: { C, india, common, sizes, pricePage, genPage, PAGES, forms, adSlot, faqHtml }
 */
module.exports = function solarPages(lang, ctx) {
  const { C, india, common, sizes, pricePage, genPage, PAGES, forms, adSlot, faqHtml } = ctx;
  const tr = t(lang);
  const HI = lang === 'hi';
  const yields = india.cities.map((c) => c.yield);
  const yLow = Math.min(...yields), yHigh = Math.max(...yields), yTypical = 1450;
  const perDay = (kw, y) => kw * y / 365;
  const round100 = (x) => Math.round(x / 100) * 100;
  const R = (a, b) => range(a, b, lang);
  const yrs = (y) => yearsText(y, lang);
  const unitsWord = tr('units', 'यूनिट');

  function facts(kw) {
    const p = C.sizePrice(india, kw);
    const sub = C.pmSuryaGharSubsidy(common, kw);
    const units = Math.round(kw * yTypical / 12 / 10) * 10;
    const r = C.solarSimple(india, common, { kw, yieldKwhPerKwYear: yTypical, units, rate: india.defaultRate });
    return {
      kw, p, sub, afterLow: p.low - sub, afterHigh: p.high - sub,
      panels: C.panelCount(india, kw), roof: kw * common.solarDefaults.sqftPerKw,
      dayLow: perDay(kw, yLow), dayHigh: perDay(kw, yHigh), dayTyp: perDay(kw, yTypical),
      month: kw * yTypical / 12, year: kw * yTypical,
      suitsUnits: units, suitsBill: round100(units * india.defaultRate), r
    };
  }

  // Stat cards shown at the top of a page. items: [icon, label, value, highlight?]
  function stats(items, title) {
    return `<section class="stats" aria-label="${esc(title || tr('In short', 'संक्षेप में'))}">${items.map(([ic, k, v, hl]) => `<div class="stat${hl ? ' hl' : ''}">${icon(ic)}<div><div class="k">${k}</div><div class="v">${v}</div></div></div>`).join('')}</section>`;
  }

  const glossary = `<section class="glossary"><h2>${tr('Words you will see', 'ये शब्द आपको दिखेंगे')}</h2><dl>
<div><dt>kW (${tr('kilowatt', 'किलोवाट')})</dt><dd>${tr('The size of a solar system. Bigger kW = more panels = more electricity.', 'सोलर सिस्टम का साइज़। ज़्यादा kW = ज़्यादा पैनल = ज़्यादा बिजली।')}</dd></div>
<div><dt>${tr('Unit', 'यूनिट')}</dt><dd>${tr('One unit on your electricity bill (1 kWh). A fan running for a full day uses about 1.5 units.', 'बिजली बिल की एक यूनिट (1 kWh)। एक पंखा पूरे दिन चले तो लगभग 1.5 यूनिट खर्च होती है।')}</dd></div>
<div><dt>${tr('Subsidy', 'सब्सिडी')}</dt><dd>${tr('Money the government pays back to you under PM Surya Ghar, after the system is installed.', 'पीएम सूर्य घर योजना में सरकार सिस्टम लगने के बाद यह पैसा आपके खाते में वापस देती है।')}</dd></div>
<div><dt>${tr('On-grid', 'ऑन-ग्रिड')}</dt><dd>${tr('Solar connected to the electricity line, without batteries. The subsidy is for grid-connected systems.', 'बिना बैटरी, बिजली लाइन से जुड़ा सोलर। सब्सिडी ग्रिड से जुड़े सिस्टम पर मिलती है।')}</dd></div>
<div><dt>${tr('Net meter', 'नेट मीटर')}</dt><dd>${tr('A two-way meter. It counts units you take from the line and units your panels send to it.', 'दो-तरफ़ा मीटर। यह लाइन से ली गई और पैनल से लाइन में भेजी गई, दोनों यूनिट गिनता है।')}</dd></div>
<div><dt>${tr('DCR panels', 'DCR पैनल')}</dt><dd>${tr('Panels made with Indian cells. Required for the subsidy; your installer will use them.', 'भारतीय सेल से बने पैनल। सब्सिडी के लिए ज़रूरी हैं; इंस्टॉलर यही लगाते हैं।')}</dd></div>
</dl></section>`;

  const examples = () => {
    const r = india.defaultRate, x = india.defaultExportRate;
    return `<h2>${tr('How solar saves money: two examples', 'सोलर से पैसे कैसे बचते हैं: दो उदाहरण')}</h2>
<p>${tr('Each solar unit your home uses replaces a unit you would buy from the electricity company. Extra units go to the grid and earn only a little.', 'घर में इस्तेमाल हुई हर सोलर यूनिट, बिजली कंपनी से खरीदी जाने वाली एक यूनिट की जगह लेती है। बची हुई यूनिट ग्रिड में जाती हैं और उन पर कम पैसा मिलता है।')} ${tr(`Example at ₹${r} a unit:`, `₹${r} प्रति यूनिट पर उदाहरण:`)}</p>
<div class="table-wrap"><table><thead><tr><th></th><th class="num">${tr('Use 700, solar makes 600', 'खपत 700, सोलर 600')}</th><th class="num">${tr('Use 600, solar makes 700', 'खपत 600, सोलर 700')}</th></tr></thead><tbody>
<tr><td>${tr('Solar units used at home', 'घर में इस्तेमाल सोलर यूनिट')}</td><td class="num">600</td><td class="num">600</td></tr>
<tr><td>${tr('Units bought from the company', 'कंपनी से खरीदी यूनिट')}</td><td class="num">100</td><td class="num">0</td></tr>
<tr><td>${tr('Extra units sold to the grid', 'ग्रिड को बेची अतिरिक्त यूनिट')}</td><td class="num">0</td><td class="num">100 × ₹${x.toFixed(2)}</td></tr>
<tr><td>${tr('Bill before → after', 'बिल पहले → बाद में')}</td><td class="num">${inr(700 * r)} → ${inr(100 * r)}</td><td class="num">${inr(600 * r)} → ₹0</td></tr>
<tr class="total"><td>${tr('Saving per month', 'हर महीने बचत')}</td><td class="num">${inr(600 * r)}</td><td class="num">${inr(600 * r + 100 * x)}</td></tr>
</tbody></table></div>
<p class="callout">${icon('check')}<span>${tr(`The second system makes 100 more units but saves only ${inr(100 * x)} more. <strong>Choose a size that makes about as much as you use.</strong>`, `दूसरा सिस्टम 100 यूनिट ज़्यादा बनाता है, पर बचत सिर्फ़ ${inr(100 * x)} ज़्यादा होती है। <strong>उतना ही बड़ा सिस्टम लें जितनी आपकी खपत है।</strong>`)}</span></p>`;
  };

  // One row per size: full price, subsidy, what you pay, panels, roof, units and payback.
  function sizeTable(highlight) {
    const rows = sizes.map((kw) => {
      const f = facts(kw);
      return `<tr id="kw-${kw}"${kw === highlight ? ' class="current"' : ''}><td><a href="${pricePage(kw)}"><strong>${kw} kW</strong></a></td><td class="num">${R(f.p.low, f.p.high)}</td><td class="num">${inr(f.sub)}</td><td class="num"><strong>${R(f.afterLow, f.afterHigh)}</strong></td><td class="num">${f.panels}</td><td class="num">${f.roof}</td><td class="num">${f.dayTyp.toFixed(0)}</td><td class="num">${inr(f.suitsBill)}</td><td class="num">${yrs(f.r.paybackYears)}</td></tr>`;
    }).join('');
    return `<div class="table-wrap"><table class="compare"><thead><tr><th>${tr('Size', 'साइज़')}</th><th class="num">${tr('Full price', 'पूरी कीमत')}</th><th class="num">${tr('Subsidy', 'सब्सिडी')}</th><th class="num">${tr('You pay', 'आप देंगे')}</th><th class="num">${tr('Panels', 'पैनल')}</th><th class="num">${tr('Roof (sq ft)', 'छत (वर्ग फ़ुट)')}</th><th class="num">${tr('Units a day', 'रोज़ की यूनिट')}</th><th class="num">${tr('Suits a bill of', 'इतने बिल के लिए')}</th><th class="num">${tr('Money back in', 'पैसा वापस')}</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="note">${tr(`Typical prices for a complete on-grid system, installed, with ${india.panelWatt} W made-in-India panels. Subsidy under PM Surya Ghar; payback at ₹${india.defaultRate} a unit. Get 2 or 3 quotes before you buy.`, `${india.panelWatt} W भारत में बने पैनल वाले पूरे ऑन-ग्रिड सिस्टम की लगवाने समेत सामान्य कीमत। सब्सिडी पीएम सूर्य घर योजना से; पैसा वापसी ₹${india.defaultRate} प्रति यूनिट पर। खरीदने से पहले 2–3 कोटेशन ज़रूर लें।`)}</p>`;
  }

  const whatYouGet = `<div class="cols">
<section class="panel">
<h2>${icon('panel')} ${tr('What the price includes', 'कीमत में क्या शामिल है')}</h2>
<ul class="ticks">
<li><strong>${tr('Solar panels', 'सोलर पैनल')}</strong> ${tr(`(${india.panelWatt} watts each, made in India; about ${Math.ceil(1000 / india.panelWatt)} for every kW)`, `(${india.panelWatt} वॉट के, भारत में बने; हर kW के लिए लगभग ${Math.ceil(1000 / india.panelWatt)})`)}</li>
<li><strong>${tr('An inverter', 'इन्वर्टर')}</strong> ${tr('of the same size, the box that turns solar power into home electricity', 'उसी साइज़ का, जो सोलर बिजली को घर की बिजली में बदलता है')}</li>
<li><strong>${tr('A steel stand', 'स्टील का स्टैंड')}</strong> ${tr('to hold the panels on your roof', 'जो छत पर पैनल को थामता है')}</li>
<li><strong>${tr('Wiring, safety switches and earthing', 'वायरिंग, सुरक्षा स्विच और अर्थिंग')}</strong></li>
<li><strong>${tr('Installation', 'इंस्टॉलेशन')}</strong>. ${tr('The two-way meter (net meter) comes from your electricity company, usually for a small fee.', 'दो-तरफ़ा मीटर (नेट मीटर) बिजली कंपनी देती है, आमतौर पर थोड़े शुल्क पर।')}</li>
</ul>
</section>
<section class="panel">
<h2>${icon('rupee')} ${tr('Why prices differ', 'कीमतें अलग क्यों होती हैं')}</h2>
<ul class="ticks">
<li><strong>${tr('Size:', 'साइज़:')}</strong> ${tr('the price per kW falls as the system gets bigger, because the inverter, wiring and labour are shared.', 'सिस्टम जितना बड़ा, प्रति kW कीमत उतनी कम, क्योंकि इन्वर्टर, वायरिंग और मज़दूरी बँट जाती है।')}</li>
<li><strong>${tr('Brand:', 'ब्रांड:')}</strong> ${tr('Adani, Waaree, Tata Power Solar and others differ by about 5–15%.', 'अदाणी, वारी, टाटा पावर सोलर आदि की कीमतों में लगभग 5–15% का फ़र्क होता है।')}</li>
<li><strong>${tr('Stand height:', 'स्टैंड की ऊँचाई:')}</strong> ${tr('a raised stand (so you can use the roof below) costs more.', 'ऊँचा स्टैंड (ताकि नीचे छत इस्तेमाल हो सके) महँगा पड़ता है।')}</li>
<li><strong>${tr('Battery:', 'बैटरी:')}</strong> ${tr('a system with batteries costs much more, and the subsidy does not cover the battery.', 'बैटरी वाला सिस्टम काफ़ी महँगा है और सब्सिडी बैटरी का खर्च नहीं देती।')}</li>
</ul>
</section>
</div>`;

  function genHubSpec() {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const cityName = (c) => (HI ? c.nameHi : c.name);
    const cols = [1, 2, 3, 5, 10].filter((k) => sizes.includes(k));
    const f2 = facts(2);
    const sizeRows = sizes.map((kw) => {
      const f = facts(kw);
      return `<tr id="kw-${kw}"><td><a href="${genPage(kw)}"><strong>${kw} kW</strong></a></td><td class="num"><strong>${f.dayTyp.toFixed(0)}</strong></td><td class="num">${f.dayLow.toFixed(1)}–${f.dayHigh.toFixed(1)}</td><td class="num">${Math.round(f.month)}</td><td class="num">${num(f.year)}</td><td class="num">${inr(f.month * india.defaultRate)}</td></tr>`;
    }).join('');
    const cityRows = india.cities.slice().sort((a, b) => b.yield - a.yield).map((c) => `<tr><td>${esc(cityName(c))}</td>${cols.map((kw) => `<td class="num">${perDay(kw, c.yield).toFixed(1)}</td>`).join('')}</tr>`).join('');
    const maxMonth = Math.max(...india.monthlyShare.map((s, m) => s / days[m]));
    const monthRows = india.monthlyShare.map((s, m) => {
      const d1 = yTypical * s / days[m];
      return `<tr><td>${MONTHS[lang][m]}</td><td class="num"><span class="bar" style="--w:${(s / days[m] / maxMonth * 100).toFixed(0)}%"></span>${d1.toFixed(1)}</td>${[2, 3, 5].map((kw) => `<td class="num">${(kw * d1).toFixed(1)}</td>`).join('')}</tr>`;
    }).join('');
    const sizeQ = (kw) => {
      const f = facts(kw);
      return { q: tr(`How many units does ${kw}kW solar make per day?`, `${kw}kW सोलर रोज़ कितनी यूनिट बनाता है?`), a: tr(`About ${f.dayTyp.toFixed(0)} units a day on average, ${f.dayLow.toFixed(1)} to ${f.dayHigh.toFixed(1)} depending on your city. That is about ${Math.round(f.month)} units a month and ${num(f.year)} a year.`, `औसतन रोज़ लगभग ${f.dayTyp.toFixed(0)} यूनिट, शहर के हिसाब से ${f.dayLow.toFixed(1)} से ${f.dayHigh.toFixed(1)}। यानी महीने में लगभग ${Math.round(f.month)} और साल में ${num(f.year)} यूनिट।`) };
    };
    const faqs = [
      sizeQ(2), sizeQ(3), sizeQ(5), sizeQ(10),
      { q: tr('How do I work out units per day for any size?', 'किसी भी साइज़ की रोज़ की यूनिट कैसे निकालें?'), a: tr(`Multiply the size in kW by about ${(yTypical / 365).toFixed(1)}. Sunny places like Rajasthan and Gujarat get up to ${(yHigh / 365).toFixed(1)} units per kW a day; cloudier places like Kolkata and Guwahati about ${(yLow / 365).toFixed(1)}.`, `kW साइज़ को लगभग ${(yTypical / 365).toFixed(1)} से गुणा करें। राजस्थान और गुजरात जैसी धूप वाली जगहों पर प्रति kW रोज़ ${(yHigh / 365).toFixed(1)} तक; कोलकाता और गुवाहाटी जैसी बादल वाली जगहों पर लगभग ${(yLow / 365).toFixed(1)}।`) },
      { q: tr('Why is my system making less than this?', 'मेरा सिस्टम इससे कम क्यों बना रहा है?'), a: tr('The usual reasons: shade from a water tank, wall or tree; dusty panels (clean them every 2–3 weeks when it is dry); cloudy or rainy weather; or the inverter switching off. If you get less than 80% of these figures for a whole month, call your installer.', 'आम कारण: पानी की टंकी, दीवार या पेड़ की छाया; धूल भरे पैनल (सूखे मौसम में हर 2–3 हफ़्ते साफ़ करें); बादल या बारिश; या इन्वर्टर का बंद होना। पूरे महीने इन आंकड़ों का 80% से कम मिले तो इंस्टॉलर को बुलाएँ।') },
      { q: tr('Which months make the most solar power?', 'किन महीनों में सबसे ज़्यादा सोलर बिजली बनती है?'), a: tr('March to May make the most. July and August, in the monsoon, make the least, often 30–40% less than April. In Tamil Nadu the dip comes in October to December instead.', 'मार्च से मई में सबसे ज़्यादा। मानसून के जुलाई-अगस्त में सबसे कम, अक्सर अप्रैल से 30–40% कम। तमिलनाडु में यह कमी अक्टूबर से दिसंबर में आती है।') }
    ];
    return {
      file: PAGES.generation,
      title: tr('Solar Panel Unit Generation Per Day: 1kW to 10kW (2kW, 3kW, 5kW) by City', 'सोलर पैनल रोज़ कितनी यूनिट बनाता है: 1kW से 10kW (2kW, 3kW, 5kW) शहर के अनुसार'),
      description: tr(`How many units solar makes a day, month and year for every size from 1kW to 10kW. A 2kW system makes about ${f2.dayTyp.toFixed(0)} units a day; check your city and month.`, `1kW से 10kW तक हर साइज़ का सोलर रोज़, महीने और साल में कितनी यूनिट बनाता है। 2kW सिस्टम रोज़ लगभग ${f2.dayTyp.toFixed(0)} यूनिट बनाता है; अपना शहर और महीना देखें।`),
      h1: tr('How Many Units Does Solar Make in a Day?', 'सोलर रोज़ कितनी यूनिट बनाता है?'),
      lede: tr('Day, month and year figures for every rooftop solar size, city by city and month by month.', 'हर रूफ़टॉप सोलर साइज़ का रोज़, महीने और साल का उत्पादन, शहर और महीने के अनुसार।'),
      heroExtra: stats([1, 2, 3, 5].map((kw, i) => ['sun', `${kw} kW`, tr(`about ${facts(kw).dayTyp.toFixed(0)} units a day`, `रोज़ लगभग ${facts(kw).dayTyp.toFixed(0)} यूनिट`), i === 1])),
      crumbs: [{ name: tr('Units per day', 'रोज़ की यूनिट'), file: PAGES.generation }],
      app: true,
      faqs,
      body: `${forms.sizeForm(2, 'generation', lang, { bill: f2.suitsBill, units: f2.suitsUnits })}
${adSlot('after-calc')}
<section class="prose">
<h2>${tr('Units by solar size', 'सोलर साइज़ के अनुसार यूनिट')}</h2>
<div class="table-wrap"><table class="compare"><thead><tr><th>${tr('Size', 'साइज़')}</th><th class="num">${tr('Units a day (average)', 'रोज़ की यूनिट (औसत)')}</th><th class="num">${tr('Cloudy to sunny city', 'बादल से धूप वाला शहर')}</th><th class="num">${tr('Units a month', 'महीने की यूनिट')}</th><th class="num">${tr('Units a year', 'साल की यूनिट')}</th><th class="num">${tr('Off your bill a month', 'हर महीने बिल में कमी')}</th></tr></thead><tbody>${sizeRows}</tbody></table></div>
<p class="note">${tr(`Panels facing south with no shade. Bill saving at ₹${india.defaultRate} a unit, if your home uses the units it makes.`, `दक्षिण दिशा में बिना छाया वाले पैनल। बिल में बचत ₹${india.defaultRate} प्रति यूनिट पर, अगर घर में बनी यूनिट इस्तेमाल हो।`)}</p>
</section>
<div class="cols">
<section class="panel">
<h2>${icon('sun')} ${tr('Units a day in your city', 'आपके शहर में रोज़ की यूनिट')}</h2>
<div class="table-wrap"><table><thead><tr><th>${tr('City', 'शहर')}</th>${cols.map((kw) => `<th class="num">${kw} kW</th>`).join('')}</tr></thead><tbody>${cityRows}</tbody></table></div>
<p class="note">${tr('Average over the year. Your real figure can be about 10% higher or lower.', 'साल का औसत। असली आंकड़ा लगभग 10% ऊपर-नीचे हो सकता है।')}</p>
</section>
<section class="panel">
<h2>${icon('calendar')} ${tr('Units a day, month by month', 'महीने के अनुसार रोज़ की यूनिट')}</h2>
<div class="table-wrap"><table class="bars"><thead><tr><th>${tr('Month', 'महीना')}</th><th class="num">1 kW</th><th class="num">2 kW</th><th class="num">3 kW</th><th class="num">5 kW</th></tr></thead><tbody>${monthRows}</tbody></table></div>
<p class="note">${tr('For a typical city. For another size, multiply the 1 kW figure by your kW.', 'सामान्य शहर के लिए। दूसरे साइज़ के लिए 1 kW के आंकड़े को अपने kW से गुणा करें।')}</p>
</section>
</div>
<section class="prose">
<h2>${tr('Is your system working properly? Check in 3 steps', 'क्या आपका सिस्टम ठीक चल रहा है? 3 कदम में जाँचें')}</h2>
<ol class="steps">
<li>${tr("Open your inverter app (or the screen on the inverter) and find <strong>today's units</strong>.", 'इन्वर्टर ऐप (या इन्वर्टर की स्क्रीन) खोलें और <strong>आज की यूनिट</strong> देखें।')}</li>
<li>${tr('On a sunny day, compare it with your city and size in the tables above.', 'धूप वाले दिन इसे ऊपर की तालिका में अपने शहर और साइज़ से मिलाएँ।')}</li>
<li>${tr('Much lower for weeks? Clean the panels, check for new shade, and call your installer.', 'हफ़्तों तक काफ़ी कम? पैनल साफ़ करें, नई छाया देखें और इंस्टॉलर को बुलाएँ।')}</li>
</ol>
<div class="pills"><a class="pill" href="${PAGES.home}">${tr('Solar price by size, with subsidy', 'साइज़ के अनुसार सोलर कीमत, सब्सिडी के साथ')}</a><a class="pill" href="${PAGES.subsidy}">${tr('How to get the subsidy', 'सब्सिडी कैसे लें')}</a></div>
</section>
${adSlot('mid')}
${faqHtml(faqs, lang)}`
    };
  }

  function homeSpec() {
    const f3 = facts(3), f1 = facts(1), f10 = facts(10);
    const chips = [1000, 2000, 3000, 5000, 8000].map((bill) => {
      const best = sizes.reduce((a, k) => (Math.abs(facts(k).suitsBill - bill) < Math.abs(facts(a).suitsBill - bill) ? k : a), sizes[0]);
      return `<a class="chip" href="${hubHref('index.html', { kw: best, bill })}">${inr(bill)} <span>→ ${best} kW</span></a>`;
    }).join('');
    const faqs = [
      { q: tr('How much do solar panels cost for a home in India in 2026?', '2026 में घर के लिए सोलर पैनल की कीमत कितनी है?'), a: tr(`A complete system costs about ${R(f1.p.low, f1.p.high)} for 1 kW, ${R(f3.p.low, f3.p.high)} for 3 kW and ${R(f10.p.low, f10.p.high)} for 10 kW. The government subsidy then pays you back up to ₹78,000.`, `पूरा सिस्टम 1 kW के लिए लगभग ${R(f1.p.low, f1.p.high)}, 3 kW के लिए ${R(f3.p.low, f3.p.high)} और 10 kW के लिए ${R(f10.p.low, f10.p.high)} का पड़ता है। फिर सरकारी सब्सिडी ₹78,000 तक वापस देती है।`) },
      { q: tr('How much subsidy does the government give?', 'सरकार कितनी सब्सिडी देती है?'), a: tr('Under PM Surya Ghar: ₹30,000 for 1 kW, ₹60,000 for 2 kW and ₹78,000 for 3 kW or more. It is paid into your bank account after installation.', 'पीएम सूर्य घर योजना में: 1 kW पर ₹30,000, 2 kW पर ₹60,000 और 3 kW या ज़्यादा पर ₹78,000। यह सिस्टम लगने के बाद आपके बैंक खाते में आती है।') },
      { q: tr('What size of solar do I need?', 'मुझे कितने साइज़ का सोलर चाहिए?'), a: tr(`Look at your monthly bill. Roughly: up to ₹1,000 → 1 kW, ₹2,000 → 2 kW, ₹2,500–3,000 → 3 kW, ₹4,000–5,000 → 5 kW. Each kW needs about ${common.solarDefaults.sqftPerKw} sq ft of open roof.`, `अपना मासिक बिल देखें। मोटे तौर पर: ₹1,000 तक → 1 kW, ₹2,000 → 2 kW, ₹2,500–3,000 → 3 kW, ₹4,000–5,000 → 5 kW। हर kW के लिए लगभग ${common.solarDefaults.sqftPerKw} वर्ग फ़ुट खुली छत चाहिए।`) },
      ...[2, 3, 5].map((kw) => {
        const f = facts(kw);
        return { q: tr(`What is the price of a ${kw}kW solar system with subsidy?`, `सब्सिडी के साथ ${kw}kW सोलर सिस्टम की कीमत कितनी है?`), a: tr(`A complete ${kw}kW system costs ${R(f.p.low, f.p.high)}, installed. After the ${inr(f.sub)} PM Surya Ghar subsidy you pay ${R(f.afterLow, f.afterHigh)}. It needs ${f.panels} panels and about ${f.roof} sq ft of roof, and makes about ${f.dayTyp.toFixed(0)} units a day.`, `पूरा ${kw}kW सिस्टम लगवाने में ${R(f.p.low, f.p.high)} लगते हैं। ${inr(f.sub)} की पीएम सूर्य घर सब्सिडी के बाद आप ${R(f.afterLow, f.afterHigh)} देते हैं। इसमें ${f.panels} पैनल और लगभग ${f.roof} वर्ग फ़ुट छत लगती है, और यह रोज़ लगभग ${f.dayTyp.toFixed(0)} यूनिट बनाता है।`) };
      }),
      { q: tr('Can rooftop solar run an AC?', 'क्या रूफ़टॉप सोलर से AC चल सकता है?'), a: tr(`Yes, in effect. A 1.5-ton inverter AC uses about 1.3 units an hour, so a 3kW system (about ${facts(3).dayTyp.toFixed(0)} units a day) covers about ${Math.round(facts(3).dayTyp / 1.3)} hours of AC a day. The AC runs from the grid as normal and your bill goes down.`, `हाँ। 1.5 टन इन्वर्टर AC घंटे में लगभग 1.3 यूनिट लेता है, इसलिए 3kW सिस्टम (रोज़ लगभग ${facts(3).dayTyp.toFixed(0)} यूनिट) रोज़ लगभग ${Math.round(facts(3).dayTyp / 1.3)} घंटे AC के बराबर बिजली बनाता है। AC सामान्य रूप से ग्रिड से चलता है और बिल कम हो जाता है।`) },
      { q: tr('How many units does 1kW solar make in a day?', '1kW सोलर रोज़ कितनी यूनिट बनाता है?'), a: tr(`About 4 units a day, a little more in sunny states. <a href="${genPage(1)}">See your city</a>.`, `रोज़ लगभग 4 यूनिट, धूप वाले राज्यों में थोड़ा ज़्यादा। <a href="${genPage(1)}">अपना शहर देखें</a>।`) }
    ];
    const cards = sizes.map((kw) => {
      const f = facts(kw);
      return `<li><a class="size-card" href="${pricePage(kw)}"><span class="size">${kw}<small>kW</small></span><span class="pay">${R(f.afterLow, f.afterHigh)}</span><span class="meta">${tr('after subsidy', 'सब्सिडी के बाद')} · ${f.dayTyp.toFixed(0)} ${tr('units/day', 'यूनिट/दिन')}</span></a></li>`;
    }).join('');
    return {
      file: PAGES.home,
      title: tr('Solar System Price in India 2026 With Subsidy – 1kW to 10kW Cost & Generation', 'सोलर सिस्टम की कीमत 2026 सब्सिडी के साथ – 1kW से 10kW तक खर्च और उत्पादन'),
      description: tr('How much rooftop solar costs in India for 1kW, 2kW, 3kW, 5kW and 10kW, how much the government subsidy pays, how many units it makes and how fast it pays back.', '1kW, 2kW, 3kW, 5kW और 10kW रूफ़टॉप सोलर की कीमत, सरकारी सब्सिडी, रोज़ की यूनिट और पैसा कितनी जल्दी वापस आता है।'),
      h1: tr('How Much Does Rooftop Solar Cost?', 'रूफ़टॉप सोलर कितने का पड़ता है?'),
      lede: tr('Pick your monthly electricity bill to see the right solar size, what you pay after the government subsidy, and how much you save.', 'अपना मासिक बिजली बिल चुनें और देखें कौन-सा सोलर साइज़ सही है, सरकारी सब्सिडी के बाद आप कितना देंगे और कितनी बचत होगी।'),
      heroExtra: `<div class="chips"><span class="chip-label">${tr('My monthly bill is about', 'मेरा मासिक बिल लगभग है')}</span>${chips}</div>`,
      app: true,
      faqs,
      body: `<section><h2 class="section-title">${tr('Price list: 1kW to 10kW', 'कीमत सूची: 1kW से 10kW')}</h2>
<ul class="size-grid">${cards}</ul></section>
${forms.sizeForm(3, 'price', lang, { bill: f3.suitsBill, units: f3.suitsUnits })}
${adSlot('after-calc')}
<section class="prose"><h2>${tr('Solar price, subsidy and size compared', 'सोलर कीमत, सब्सिडी और साइज़ की तुलना')}</h2>
<p>${tr('Find the row closest to your monthly electricity bill. Choose a size that makes about as many units as you use: extra units sold to the grid earn very little.', 'अपने मासिक बिजली बिल के सबसे पास वाली पंक्ति देखें। उतना ही बड़ा सिस्टम लें जितनी यूनिट आप इस्तेमाल करते हैं: ग्रिड को बेची गई अतिरिक्त यूनिट पर बहुत कम पैसा मिलता है।')}</p>
${sizeTable(null)}
<div class="pills"><a class="pill" href="${PAGES.generation}">${tr('Units a day for each size, by city', 'हर साइज़ की रोज़ की यूनिट, शहर के अनुसार')}</a><a class="pill" href="${PAGES.subsidy}">${tr('How to get the subsidy', 'सब्सिडी कैसे लें')}</a></div>
</section>
${whatYouGet}
<section class="prose">${examples()}</section>
<section><h2 class="section-title">${tr('More tools', 'और टूल')}</h2>
<ul class="tool-grid">
<li><a href="${PAGES.subsidy}">${icon('gift')}<strong>${tr('Government subsidy', 'सरकारी सब्सिडी')}</strong><small>${tr('How much you get and how to apply', 'कितनी मिलती है और कैसे आवेदन करें')}</small></a></li>
<li><a href="${PAGES.solar}">${icon('sun')}<strong>${tr('Gujarat solar savings', 'गुजरात सोलर बचत')}</strong><small>${tr("Uses your electricity company's exact rates", 'आपकी बिजली कंपनी की सटीक दरों से')}</small></a></li>
<li><a href="${PAGES.gujaratBill}">${icon('bolt')}<strong>${tr('Gujarat electricity bill', 'गुजरात बिजली बिल')}</strong><small>UGVCL, MGVCL, DGVCL, PGVCL, Torrent</small></a></li>
<li><a href="${PAGES.ev}">${icon('car')}<strong>${tr('Electric vehicle charging', 'इलेक्ट्रिक गाड़ी चार्जिंग')}</strong><small>${tr('Cost per km at home and outside', 'घर और बाहर, प्रति किमी खर्च')}</small></a></li>
${(ctx.states || []).map((st) => `<li><a href="${st.stateSlug}-electricity-bill-calculator.html">${icon('bolt')}<strong>${esc(tr(`${st.state} electricity bill`, `${st.stateHi} बिजली बिल`))}</strong><small>${tr('Bill and rooftop solar for your state', 'आपके राज्य का बिल और सोलर')}</small></a></li>`).join('')}
</ul></section>
${glossary}
${faqHtml(faqs, lang)}`
    };
  }

  return [homeSpec(), genHubSpec()];
};
