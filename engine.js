// Oyun kuralları. Arayüzden bağımsızdır; Node ile test edilir. Metinler [Türkçe, İngilizce].
const G = (() => {
const RISK = [0, 4, 8, 13, 19, 26, 34, 43, 50];
const DAYS = 12, SLOTS = 5;
const TARGET = [35, 55, 80, 110, 145, 180, 230, 280, 340, 420, 510, 650];

// v: değer, inc: ısıtma başına ısı, rm: risk çarpanı, w: pazarda çıkma ağırlığı
const EGGS = {
  koy:   {v: 10, inc: .5,  rm: 1,   w: 0, cost: 2, n: ['Köy', 'Farm'], d: ['Sıradan, dengeli yumurta.', 'Plain and balanced.']},
  mavi:  {v: 9,  inc: .8,  rm: 1.3, w: 5, cost: 3, n: ['Mavi', 'Blue'], d: ['Hızlı ısınır, daha kolay çatlar.', 'Heats fast, cracks more easily.']},
  tas:   {v: 11, inc: .4,  rm: .5,  w: 5, cost: 3, n: ['Taş', 'Stone'], d: ['Çatlama riski yarıya iner, yavaş ısınır.', 'Half the crack risk, heats slowly.']},
  buz:   {v: 11, inc: .4,  rm: 1,   w: 4, cost: 3, n: ['Buz', 'Ice'], d: ['İlk 3 ısıtma risksizdir.', 'The first 3 warms are safe.']},
  ikiz:  {v: 8,  inc: .5,  rm: 1.5, w: 4, cost: 4, n: ['İkiz', 'Twin'], d: ['Satış iki kat öder, risk 1,5 kat.', 'Sells for double, 1.5x risk.']},
  curuk: {v: 9,  inc: .5,  rm: 1,   w: 4, cost: 3, n: ['Çürük', 'Rotten'], d: ['Satarsan yarım öder. Çatlarsa tam öder.', 'Sells for half. Pays in full when it cracks.']},
  altin: {v: 20, inc: .5,  rm: 1.4, w: 2, cost: 6, n: ['Altın', 'Golden'], d: ['Çok değerli, narin.', 'Very valuable, fragile.']},
  ejder: {v: 9,  inc: 0,   rm: 1.4, w: 2, cost: 6, n: ['Ejder', 'Dragon'], d: ['Her ısıtma ısıyı 1,45 ile çarpar.', 'Each warm multiplies heat by 1.45.']},
  yanki: {v: 8,  inc: .5,  rm: 1.1, w: 2, cost: 5, n: ['Yankı', 'Echo'], d: ['Son sattığın yumurtanın değerini alır.', 'Copies the value of the last egg you sold.']},
  guguk: {v: 6,  inc: .5,  rm: 1,   w: 2, cost: 5, n: ['Guguk', 'Cuckoo'], d: ['Başka yumurta sattıkça kalıcı +2 değer.', 'Gains +2 value for good each time you sell another egg.']}
};
// r: 0 yaygın, 1 az bulunur, 2 nadir
const CHARMS = {
  yastik: {r: 0, n: ['Saman yastık', 'Straw pillow'], d: ['Çatlama riski 4 puan azalır.', 'Crack risk drops by 4 points.']},
  soba:   {r: 0, n: ['Soba', 'Stove'], d: ['Her ısıtma +0,2 ısı daha verir.', 'Each warm gives +0.2 more heat.']},
  kahve:  {r: 0, n: ['Köy kahvesi', 'Village cafe'], d: ['Köy yumurtaları +8 değer.', 'Farm eggs get +8 value.']},
  fener:  {r: 0, n: ['Yedek fener', 'Spare lantern'], d: ['Her gün +1 fener hakkı.', '+1 lantern use every day.']},
  tava:   {r: 0, n: ['Omlet tavası', 'Omelette pan'], d: ['Çatlayan yumurta değerinin %40\'ını öder.', 'Cracked eggs pay 40% of their worth.']},
  acele:  {r: 0, n: ['Kum saati', 'Hourglass'], d: ['En çok 3 ısıtmayla satarsan x1,7.', 'x1.7 if sold after 3 warms or fewer.']},
  sabir:  {r: 0, n: ['Sabır taşı', 'Patience stone'], d: ['En az 6 ısıtmayla satarsan x2,2.', 'x2.2 if sold after 6 warms or more.']},
  tuz:    {r: 0, n: ['Tuzluk', 'Salt shaker'], d: ['Günün ilk yumurtası x2.', 'First egg of the day sells for x2.']},
  mum:    {r: 0, n: ['Son mum', 'Last candle'], d: ['Günün son yumurtası x2,2.', 'Last egg of the day sells for x2.2.']},
  kumes:  {r: 0, n: ['Tünek', 'Perch'], d: ['Taşıdığın her eşya için +3 değer.', '+3 value for every item you carry.']},
  kumbara:{r: 0, n: ['Yem çuvalı', 'Feed sack'], d: ['Her gün sonunda +2 yem.', '+2 feed at the end of each day.']},
  faiz:   {r: 0, n: ['Ambar', 'Granary'], d: ['Gün sonunda her 4 yem için +1 yem, en çok 4.', 'At day end, +1 feed per 4 you hold, up to 4.']},
  kabuk:  {r: 1, n: ['Kabuk kolye', 'Shell necklace'], d: ['Her çatlak bu eşyaya kalıcı +0,3 ısı ekler.', 'Every crack adds +0.3 heat to this item for good.']},
  seri:   {r: 1, n: ['Tespih', 'Prayer beads'], d: ['Gün içinde art arda her satış +0,5 ısı.', '+0.5 heat per sale in a row today.']},
  mahalle:{r: 1, n: ['Pazar tezgahı', 'Market stall'], d: ['Bugün satılan her farklı tür için +0,6 ısı.', '+0.6 heat per different egg type sold today.']},
  isilti: {r: 1, n: ['Mercek', 'Lens'], d: ['Fener tuttuğun yumurta x1,8.', 'Eggs you checked with the lantern sell for x1.8.']},
  kasik:  {r: 1, n: ['Altın kaşık', 'Golden spoon'], d: ['Altın yumurtalar x2.', 'Golden eggs sell for x2.']},
  dolap:  {r: 1, n: ['Buzluk', 'Icebox'], d: ['Buz yumurtaların ilk 5 ısıtması risksiz ve x1,5.', 'Ice eggs: first 5 warms are safe, and x1.5.']},
  koruk:  {r: 1, n: ['Körük', 'Bellows'], d: ['Her ısıtma, önceki ısıtma sayısı kadar +0,1 ısı verir.', 'Each warm gives +0.1 heat per warm already done.']},
  kulucka:{r: 1, n: ['Kuluçka makinesi', 'Incubator'], d: ['Civciv 7 ısıtmada çıkar ve x3 öder.', 'Chicks hatch at 7 warms and pay x3.']},
  pazarlik:{r: 1, n: ['Kasket', 'Flat cap'], d: ['Pazarda eşya ve yumurtalar 1 yem ucuz.', 'Items and eggs cost 1 feed less.']},
  eldiven:{r: 1, n: ['Fırın eldiveni', 'Oven mitt'], d: ['Her yumurtanın ilk 3 ısıtması risksiz.', 'The first 3 warms of every egg are safe.']},
  tek:    {r: 1, n: ['Boş sandık', 'Empty crate'], d: ['Her boş eşya yuvası +1 ısı.', '+1 heat for every empty item slot.']},
  ikizler:{r: 1, n: ['Beşik', 'Cradle'], d: ['İkiz yumurtaların riski normale iner.', 'Twin eggs have normal risk.']},
  koku:   {r: 1, n: ['Sarımsak', 'Garlic'], d: ['Çürük yumurta çatlayınca x2,5 öder.', 'Rotten eggs pay x2.5 when they crack.']},
  saat:   {r: 1, n: ['Guguklu saat', 'Cuckoo clock'], d: ['Günün her üçüncü satışı x2,5.', 'Every third sale of the day pays x2.5.']},
  ari:    {r: 1, n: ['Kovan', 'Beehive'], d: ['Sattığın yumurta kalıcı +3 değer kazanır.', 'Each egg you sell gains +3 value for good.']},
  kedi:   {r: 2, n: ['Kara kedi', 'Black cat'], d: ['Tüm satışlar x2, risk 1,4 kat.', 'All sales x2, risk is 1.4x.']},
  nazar:  {r: 2, n: ['Nazar boncuğu', 'Evil eye bead'], d: ['Her günün ilk çatlağını önler.', 'Prevents the first crack of each day.']},
  sigorta:{r: 2, n: ['Sigorta kağıdı', 'Insurance slip'], d: ['Kiranın en az yarısı varsa seni bir kez kurtarır, sonra yok olur.', 'Saves you once if you have at least half the rent, then it is gone.']}
};
const BOSSES = {
  don:     {n: ['Ayaz', 'Frost'], d: ['Her ısıtma 0,2 daha az ısı verir.', 'Each warm gives 0.2 less heat.']},
  karanlik:{n: ['Sis', 'Fog'], d: ['Çatlama riski gizli.', 'Crack risk is hidden.']},
  fenersiz:{n: ['Kesik elektrik', 'Power cut'], d: ['Bugün fener yok.', 'No lantern today.']},
  eksik:   {n: ['Çalınan yumurta', 'Stolen egg'], d: ['Bugün bir yumurtan eksik.', 'One egg fewer today.']},
  gurultu: {n: ['Traktör', 'Tractor'], d: ['Risk 4 puan artar.', 'Risk rises by 4 points.']},
  vergi:   {n: ['Haraç', 'Tribute'], d: ['Satışlar %20 az öder.', 'Sales pay 20% less.']},
  kilit:   {n: ['Kilitli kiler', 'Locked pantry'], d: ['İlk sıradaki eşyan bugün çalışmaz.', 'Your first item does not work today.']}
};
const DECKS = {
  koy:  {n: ['Köy sepeti', 'Farm basket'], e: ['koy','koy','koy','koy','koy','koy','koy','mavi','tas','buz'], c: []},
  kis:  {n: ['Kış sepeti', 'Winter basket'], e: ['buz','buz','buz','buz','tas','tas','tas','koy','koy','koy'], c: []},
  copluk:{n: ['Çöplük sepeti', 'Scrap basket'], e: ['curuk','curuk','curuk','curuk','koy','koy','koy','koy','koy','koy'], c: ['tava']}
};
const DIFF = [
  ['Normal', 'Normal'],
  ['Kira %20 yüksek', 'Rent is 20% higher'],
  ['Ayrıca günlük fener 1', 'Also only 1 lantern a day'],
  ['Ayrıca pazar 1 yem pahalı', 'Also the market costs 1 more feed'],
  ['Ayrıca kira %45 yüksek', 'Also rent is 45% higher']
];

const rnd = S => { let t = S.rng = (S.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
const shuffle = (S, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };

const egg = (S, id) => S.deck.find(e => e.id === id);
const charm = (S, k) => S.charms.find((c, i) => c.k === k && !(S.boss === 'kilit' && S.phase === 'day' && i === 0));
const has = (S, k) => !!charm(S, k);
const cur = S => S.cur < 0 ? null : S.hand[S.cur];

function target(day, diff) {
  const b = day <= DAYS ? TARGET[day - 1] : TARGET[DAYS - 1] * Math.pow(1.6, day - DAYS);
  return Math.round(b * (diff >= 4 ? 1.45 : diff >= 1 ? 1.2 : 1) / 5) * 5;
}
function create(o) {
  const S = {v: 1, rng: o.seed | 0, daily: o.daily || null, base: o.deck || 'koy', diff: o.diff || 0, deck: [], nid: 1, charms: [], feed: 4, day: 0, phase: 'day', hand: [], cur: -1,
    lastV: 0, lastBoss: '', boss: '', shop: null, st: {sold: 0, crack: 0, hatch: 0, best: 0, total: 0}, endless: false};
  for (const t of DECKS[S.base].e) S.deck.push({id: S.nid++, t, b: 0});
  for (const k of DECKS[S.base].c) S.charms.push({k, n: 0});
  startDay(S);
  return S;
}
function startDay(S) {
  S.day++; S.phase = 'day'; S.shop = null;
  S.boss = S.day % 3 === 0 ? pick(S, Object.keys(BOSSES).filter(b => b !== S.lastBoss && !(b === 'kilit' && !S.charms.length))) : '';
  if (S.boss) S.lastBoss = S.boss;
  const n = Math.min(S.deck.length, S.boss === 'eksik' ? 4 : 5);
  S.hand = shuffle(S, S.deck).slice(0, n).map(e => ({id: e.id, h: 0, m: 1, c: null, u: Array.from({length: 9}, () => rnd(S) * 100)}));
  S.cur = -1; S.earned = 0; S.target = target(S.day, S.diff);
  S.lamps = S.boss === 'fenersiz' ? 0 : (S.diff >= 2 ? 1 : 2) + (has(S, 'fener') ? 1 : 0);
  S.d = {done: 0, sold: 0, run: 0, types: [], eye: false, crack: 0};
}
const hatchAt = S => has(S, 'kulucka') ? 7 : 8;
function riskAt(S, x, h = x.h) {
  const t = egg(S, x.id).t;
  if (h === 0) return 0;
  if (t === 'buz' && h < (has(S, 'dolap') ? 5 : 3)) return 0;
  if (has(S, 'eldiven') && h < 3) return 0;
  let r = RISK[Math.min(h, 8)] * (t === 'ikiz' && has(S, 'ikizler') ? 1 : EGGS[t].rm);
  if (has(S, 'kedi')) r *= 1.4;
  if (has(S, 'yastik')) r -= 4;
  if (S.boss === 'gurultu') r += 4;
  return Math.max(0, Math.min(95, r));
}
function heatUp(S, x) { // bir ısıtmadan sonraki ısı
  const t = egg(S, x.id).t;
  let add = EGGS[t].inc + (has(S, 'soba') ? .2 : 0) + (has(S, 'koruk') ? .1 * x.h : 0) - (S.boss === 'don' ? .2 : 0);
  return Math.round(Math.max(x.m + .1, (t === 'ejder' ? x.m * 1.45 : x.m) + add) * 100) / 100;
}
function worth(S, x, hatch = false) {
  const e = egg(S, x.id), t = e.t;
  let V = (t === 'yanki' ? Math.max(EGGS.yanki.v, S.lastV) : EGGS[t].v) + e.b, M = x.m, X = 1;
  if (t === 'koy' && has(S, 'kahve')) V += 8;
  if (has(S, 'kumes')) V += 3 * S.charms.length;
  const k = charm(S, 'kabuk'); if (k) M += .3 * k.n;
  if (has(S, 'seri')) M += .5 * S.d.run;
  if (has(S, 'mahalle')) M += .6 * S.d.types.length;
  if (has(S, 'tek')) M += SLOTS - S.charms.length;
  if (t === 'ikiz') X *= 2;
  if (t === 'curuk') X *= .5;
  if (hatch) X *= has(S, 'kulucka') ? 3 : 2;
  if (has(S, 'acele') && x.h <= 3) X *= 1.7;
  if (has(S, 'sabir') && x.h >= 6) X *= 2.2;
  if (has(S, 'tuz') && S.d.done === 0) X *= 2;
  if (has(S, 'mum') && S.hand.length === 1) X *= 2.2;
  if (has(S, 'isilti') && x.c) X *= 1.8;
  if (has(S, 'kasik') && t === 'altin') X *= 2;
  if (has(S, 'dolap') && t === 'buz') X *= 1.5;
  if (has(S, 'kedi')) X *= 2;
  if (has(S, 'saat') && S.d.sold % 3 === 2) X *= 2.5;
  if (S.boss === 'vergi') X *= .8;
  return {V, M, X, total: Math.max(1, Math.floor(V * M * X + 1e-9))};
}
function crackPay(S, x) {
  const w = worth(S, x), rot = egg(S, x.id).t === 'curuk'; let p = 0;
  if (rot) p += w.V * w.M * (w.X / .5) * (has(S, 'koku') ? 2.5 : 1);
  if (has(S, 'tava')) p += w.total * .4;
  return Math.floor(p + 1e-9);
}
function select(S, i) {
  if (S.phase !== 'day' || !S.hand[i] || i === S.cur) return null;
  const c = cur(S); if (c && c.h > 0) return null;
  S.cur = i; return {e: 'select'};
}
function warm(S) {
  const x = cur(S); if (S.phase !== 'day' || !x) return null;
  if (x.u[x.h] < riskAt(S, x)) {
    if (has(S, 'nazar') && !S.d.eye) { S.d.eye = true; x.u[x.h] = 100; return Object.assign(step(S, x), {saved: true}); }
    const pay = crackPay(S, x), t = egg(S, x.id).t; S.earned += pay; S.st.total += pay; S.st.crack++; S.d.crack++; S.d.run = 0;
    for (const c of S.charms) if (c.k === 'kabuk') c.n++;
    return done(S, {e: 'crack', pay, t});
  }
  return step(S, x);
}
function step(S, x) {
  x.m = heatUp(S, x); x.h++;
  return x.h >= hatchAt(S) ? sellIt(S, x, true) : {e: 'warm'};
}
function sell(S) { const x = cur(S); return S.phase !== 'day' || !x || x.h < 1 ? null : sellIt(S, x, false); }
function sellIt(S, x, hatch) {
  const w = worth(S, x, hatch), e = egg(S, x.id), had = safeSteps(S, x, 8);
  S.earned += w.total; S.st.total += w.total; S.st.sold++; S.st.best = Math.max(S.st.best, w.total); if (hatch) S.st.hatch++;
  S.d.sold++; S.d.run++; if (!S.d.types.includes(e.t)) S.d.types.push(e.t);
  S.lastV = w.V - (e.t === 'yanki' ? e.b : 0);
  if (has(S, 'ari')) e.b += 3;
  for (const o of S.deck) if (o.t === 'guguk' && o.id !== e.id) o.b += 2;
  return done(S, {e: hatch ? 'hatch' : 'sell', pay: w.total, w, t: e.t, had});
}
function done(S, ev) {
  S.hand.splice(S.cur, 1); S.cur = -1; S.d.done++;
  if (!S.hand.length) Object.assign(ev, {end: endDay(S)});
  return ev;
}
// önümüzdeki en çok k ısıtmadan kaçı güvenli
function safeSteps(S, x, k) { let n = 0; while (n < k && x.h + n < hatchAt(S) && !(x.u[x.h + n] < riskAt(S, x, x.h + n))) n++; return n; }
function lamp(S) {
  const x = cur(S); if (S.phase !== 'day' || !x || S.lamps < 1 || x.c) return null;
  S.lamps--; const n = safeSteps(S, x, 3); x.c = {at: x.h, n, all: n === 3 || x.h + n >= hatchAt(S)}; return {e: 'lamp', n};
}
function finishEarly(S) { const c = cur(S); if (S.phase !== 'day' || S.earned < S.target || (c && c.h > 0)) return null; return {e: 'end', end: endDay(S)}; }
function endDay(S) {
  if (S.earned < S.target) {
    const i = S.charms.findIndex(c => c.k === 'sigorta'), on = has(S, 'sigorta');
    if (!on || S.earned < S.target / 2) { S.phase = 'over'; S.cur = -1; return {lost: true}; }
    S.charms.splice(i, 1); S.insured = true;
  } else S.insured = false;
  const rows = [['base', 4]];
  if (S.boss) rows.push(['boss', 3]);
  if (S.hand.length) rows.push(['left', S.hand.length]);
  if (S.earned >= S.target * 2) rows.push(['over', 2]);
  if (has(S, 'kumbara')) rows.push(['kumbara', 2]);
  const f = has(S, 'faiz') ? Math.min(4, Math.floor(S.feed / 4)) : 0; if (f) rows.push(['faiz', f]);
  S.feed += rows.reduce((a, r) => a + r[1], 0); S.pay = rows; S.hand = []; S.cur = -1;
  if (S.day === DAYS && !S.endless) { S.phase = 'won'; return {won: true}; }
  openShop(S); return {ok: true};
}
function goEndless(S) { if (S.phase !== 'won') return null; S.endless = true; openShop(S); return {e: 'shop'}; }
function price(S, c) { return Math.max(1, c - (has(S, 'pazarlik') ? 1 : 0) + (S.diff >= 3 ? 1 : 0)); }
function stock(S) {
  const own = S.charms.map(c => c.k), pool = Object.keys(CHARMS).filter(k => !own.includes(k)), items = [];
  while (items.length < 3 && pool.length) {
    const w = pool.map(k => [6, 3, 1][CHARMS[k].r]); let r = rnd(S) * w.reduce((a, b) => a + b, 0), i = 0; while (i < w.length - 1 && (r -= w[i]) >= 0) i++;
    const k = pool.splice(i, 1)[0]; items.push({y: 'c', k, cost: [4, 6, 8][CHARMS[k].r], sold: false});
  }
  const ks = Object.keys(EGGS).filter(k => EGGS[k].w);
  for (let j = 0; j < 2; j++) { let r = rnd(S) * ks.reduce((a, k) => a + EGGS[k].w, 0), i = 0; while (i < ks.length - 1 && (r -= EGGS[ks[i]].w) >= 0) i++; items.push({y: 'e', k: ks.splice(i, 1)[0], sold: false}); items[items.length - 1].cost = EGGS[items[items.length - 1].k].cost; }
  return items;
}
function openShop(S) { S.phase = 'shop'; S.boss = ''; S.shop = {items: stock(S), roll: 2, up: 2, rm: 3}; }
function buy(S, i) {
  const it = S.shop && S.shop.items[i]; if (S.phase !== 'shop' || !it || it.sold) return null;
  const c = price(S, it.cost); if (S.feed < c || (it.y === 'c' && S.charms.length >= SLOTS)) return null;
  S.feed -= c; it.sold = true;
  if (it.y === 'c') S.charms.push({k: it.k, n: 0}); else S.deck.push({id: S.nid++, t: it.k, b: 0});
  return {e: 'buy'};
}
function sellCharm(S, i) { if (S.phase !== 'shop' || !S.charms[i]) return null; S.feed += refund(S.charms[i].k); S.charms.splice(i, 1); return {e: 'buy'}; }
const refund = k => [2, 3, 4][CHARMS[k].r];
function moveCharm(S, i) { if (S.phase !== 'shop' || i < 1 || !S.charms[i]) return null; [S.charms[i - 1], S.charms[i]] = [S.charms[i], S.charms[i - 1]]; return {e: 'move'}; }
function reroll(S) { if (S.phase !== 'shop' || S.feed < S.shop.roll) return null; S.feed -= S.shop.roll++; S.shop.items = stock(S); return {e: 'roll'}; }
function upgrade(S, id) { const e = egg(S, id); if (S.phase !== 'shop' || !e || S.feed < S.shop.up) return null; S.feed -= S.shop.up++; e.b += 7; return {e: 'buy'}; }
function remove(S, id) { if (S.phase !== 'shop' || !egg(S, id) || S.feed < S.shop.rm || S.deck.length <= 5) return null; S.feed -= S.shop.rm++; S.deck = S.deck.filter(e => e.id !== id); return {e: 'buy'}; }
function next(S) { if (S.phase !== 'shop') return null; startDay(S); return {e: 'day'}; }
function valid(S) { // bozuk kayıt oyunu çökertmesin
  try { return S.v === 1 && ['day', 'shop', 'over', 'won'].includes(S.phase) && Number.isFinite(S.feed) && Number.isFinite(S.earned) && S.deck.length >= 5 && S.deck.every(e => EGGS[e.t] && Number.isFinite(e.b)) && S.charms.every(c => CHARMS[c.k]) && S.hand.every(x => egg(S, x.id) && x.u.length === 9) && S.cur < S.hand.length && !!S.d && !!S.st && (S.phase !== 'day' || S.hand.length > 0) && (S.phase !== 'shop' || S.shop.items.every(i => i.y === 'c' ? CHARMS[i.k] : EGGS[i.k])) && (!S.boss || !!BOSSES[S.boss]); } catch (e) { return false; }
}
return {RISK, DAYS, SLOTS, TARGET, EGGS, CHARMS, BOSSES, DECKS, DIFF, create, egg, cur, has, charm, target, riskAt, heatUp, hatchAt, worth, crackPay, select, warm, sell, lamp, finishEarly, goEndless, price, buy, sellCharm, refund, moveCharm, reroll, upgrade, remove, next, safeSteps, valid, hash};
})();
if (typeof module !== 'undefined') module.exports = G;
