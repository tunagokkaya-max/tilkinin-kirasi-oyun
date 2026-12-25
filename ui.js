{
const $ = i => document.getElementById(i), KEY = 'tilkinin-kirasi';
let M = {lang: 0, mute: false, music: true, buzz: true, runs: 0, wins: 0, open: 0, bestDay: 0, bestSale: 0, daily: {}, seen: [], ach: [], base: 'koy', diff: 0};
let S = null, scr = 'menu', modal = null, note = null, anim = '', flash = '', sure = false, lock = 0;
const T = {
  name: ['Tilki Gelmeden', 'Before the Fox'], tag: ['Yumurtayı ısıt, çatlamadan sat, tilki gelmeden çiti sağlamlaştır.', 'Warm the egg, sell before it cracks, fix the fence before the fox comes.'],
  cont: ['Devam et', 'Continue'], newg: ['Yeni oyun', 'New game'], daily: ['Günün yarışı', 'Daily run'], how: ['Nasıl oynanır', 'How to play'], coll: ['Koleksiyon', 'Collection'], opt: ['Ayarlar', 'Settings'],
  day: ['Gün', 'Day'], rent: ['Çit', 'Fence'], warm: ['Isıt', 'Warm'], sell: ['Sat', 'Sell'], lamp: ['Fener', 'Lantern'], risk: ['Risk %', 'Risk '], hid: ['Risk gizli', 'Risk hidden'], left: ['kaldı', 'left'],
  pick: ['Isıtacağın yumurtayı seç', 'Pick an egg to warm'], coins: ['altın', 'coins'], endday: ['Çiti onar, günü bitir', 'Fix the fence and end the day'], per: ['Kalan her yumurta +1 yem', '+1 feed per egg left'],
  basket: ['Sepet', 'Basket'], menu: ['Menü', 'Menu'], close: ['Kapat', 'Close'], market: ['Pazar', 'Market'], feed: ['yem', 'feed'], items: ['Eşyaların', 'Your items'], next: ['Sonraki gün', 'Next day'], reroll: ['Tezgahı yenile', 'Restock'],
  up: ['Yumurta geliştir', 'Improve an egg'], upd: ['Seçtiğin yumurta kalıcı +7 değer kazanır.', 'The egg you choose gains +7 value for good.'], rm: ['Yumurta çıkar', 'Remove an egg'], rmd: ['Zayıf yumurtayı at, iyiler daha sık gelsin. En az 5 yumurta kalmalı.', 'Drop a weak egg so good ones come up more. You must keep 5.'],
  sold: ['Satıldı', 'Sold'], full: ['Yuvalar dolu', 'Slots full'], sellit: ['Sat', 'Sell'], first: ['Başa al', 'Move left'], empty: ['Henüz eşyan yok. Eşyalar satışlarını güçlendirir.', 'No items yet. Items make your sales stronger.'],
  over: ['Tilki kümese girdi', 'The fox got in'], won: ['Tilki pes etti!', 'The fox gave up!'], again: ['Tekrar oyna', 'Play again'], endless: ['Sonsuz modda devam et', 'Keep going in endless mode'], copy: ['Sonucu kopyala', 'Copy result'], copied: ['Kopyalandı', 'Copied'],
  v: ['Değer', 'Value'], h: ['Isı', 'Heat'], locked: ['Kilitli', 'Locked'], choose: ['Sepetini seç', 'Choose a basket'], diff: ['Zorluk', 'Difficulty'], start: ['Başla', 'Start'],
  snd: ['Ses', 'Sound'], on: ['açık', 'on'], off: ['kapalı', 'off'], lang: ['English', 'Türkçe'], quit: ['Ana menü (oyun kaydedilir)', 'Main menu (game is saved)'], wipe: ['Tüm ilerlemeyi sil', 'Erase all progress'], sure: ['Emin misin? Geri alınamaz', 'Sure? This cannot be undone'],
  lost: ['Devam eden oyunun silinecek.', 'Your current game will be lost.']
};
const PAY = {base: ['Günlük', 'Daily'], boss: ['Tilki günü', 'Fox day'], left: ['Kalan yumurta', 'Eggs left'], over: ['Hedefin 2 katı', 'Twice the goal'], kumbara: ['Yem çuvalı', 'Feed sack'], faiz: ['Ambar', 'Granary']};
const ACH = {
  hatch: [['İlk civciv', 'First chick'], ['Bir yumurtadan civciv çıkar.', 'Hatch an egg.']], s200: [['İyi pazarlık', 'Good deal'], ['Tek satışta 200 altın kazan.', 'Earn 200 coins in one sale.']],
  s1000: [['Rekor satış', 'Record sale'], ['Tek satışta 1.000 altın kazan.', 'Earn 1,000 coins in one sale.']], crack4: [['Omlet günü', 'Omelette day'], ['Bir günde 4 yumurta çatlat ve yine de çiti onar.', 'Crack 4 eggs in a day and still fix the fence.']],
  full: [['Tıka basa', 'Packed'], ['5 eşya taşı.', 'Carry 5 items.']], early: [['Erken paydos', 'Early finish'], ['3 yumurta kalmışken günü bitir.', 'End a day with 3 eggs left.']],
  win: [['Kümesin bekçisi', 'Coop keeper'], ['12 günü tamamla.', 'Survive 12 days.']], hard: [['Tilkiden kurnaz', 'Outfoxed'], ['En yüksek zorlukta kazan.', 'Win on the highest difficulty.']], day15: [['Uykusuz geceler', 'Sleepless nights'], ['15. günü geç.', 'Get past day 15.']]
};
const L = a => a[M.lang], t = k => T[k][M.lang], f = n => n >= 1e12 ? n.toExponential(2) : Math.floor(n).toLocaleString(M.lang ? 'en-US' : 'tr-TR');
const d = n => (Math.round(n * 100) / 100).toLocaleString(M.lang ? 'en-US' : 'tr-TR', {maximumFractionDigits: 2});
const pct = r => M.lang ? Math.round(r) + '%' : '%' + Math.round(r);
const today = () => { const x = new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };

// iOS uygulamasına ileti; tarayıcıda yoktur ve sessizce geçilir
const app = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.oyun;
// ana ekrana ekleme ipucu: yalnızca telefonda, tarayıcıda ve gömülü değilken
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canAdd = !app && self === top && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && (ios || /Android/.test(navigator.userAgent)) && !!document.querySelector('link[rel=manifest]');
const native = (k, v) => { if (app) try { app.postMessage({k, v: String(v)}); } catch (e) {} };
function save() { const j = JSON.stringify({M, S}); try { localStorage.setItem(KEY, j); } catch (e) {} native('kaydet', j); }
function load(o) {
  if (!o) try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!o || typeof o !== 'object') return;
  if (o.M && typeof o.M === 'object') for (const k in M) if (typeof o.M[k] === typeof M[k] && Array.isArray(o.M[k]) === Array.isArray(M[k])) M[k] = o.M[k];
  if (!G.DECKS[M.base]) M.base = 'koy';
  M.lang = M.lang ? 1 : 0; M.diff = Math.min(Math.max(0, M.diff | 0), 4);
  if (o.S && G.valid(o.S)) S = o.S;
}
const BUZZ = {isit: 'isit', catla: 'catla', kazan: 'kazan', kaybet: 'kaybet', civciv: 'kazan', sat: 'sat'};
const snd = (k, n) => { if (!M.mute) Ses.play(k, n); if (M.buzz && BUZZ[k]) native('titre', BUZZ[k]); };
const tune = () => Ses.music(M.music && !M.mute);

/* ---- çizimler ---- */
let gid = 0;
const K = '#1f1c52';
const COL = {koy: ['#f8e3c4', '#f7904a', '#f8f1e4'], mavi: ['#a7a3e8', '#433f92', '#d5d3f7'], tas: ['#cbc6d6', '#5d5985', '#e6e3ec'], buz: ['#e4e9ff', '#8d89d6', '#fff'], ikiz: ['#f7904a', '#d92f58', '#ffd2ad'], curuk: ['#c4b23c', '#5b5320', '#e6dc8c'], altin: ['#ffc93a', '#f7904a', '#fff1bf'], ejder: ['#f4607f', '#1f1c52', '#ffb3c2'], yanki: ['#6f6ac9', '#f8f1e4', '#a7a3e8'], guguk: ['#f8f1e4', '#f4607f', '#fff']};
function mark(k, c) {
  const s = `fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"`;
  return {koy: `<g fill="${c}"><circle cx="128" cy="70" r="6"/><circle cx="142" cy="118" r="9"/><circle cx="60" cy="142" r="8"/><circle cx="104" cy="112" r="5"/><circle cx="118" cy="158" r="7"/></g>`,
    mavi: `<path ${s} d="M44 128q14-14 28 0t28 0t28 0t28 0M50 158q12-12 25 0t25 0t25 0t25 0"/>`, tas: `<path ${s} d="M120 50l18 22-14 20M52 120l22 8 4 24M112 128l26 6 8 24M88 176l22-8"/>`,
    buz: `<path ${s} d="M100 78v72M69 96l62 36M131 96l-62 36M90 84l10 10 10-10M90 144l10-10 10 10"/>`, ikiz: `<circle cx="82" cy="126" r="20" fill="none" stroke="${c}" stroke-width="7"/><circle cx="122" cy="126" r="20" fill="none" stroke="${c}" stroke-width="7"/>`,
    curuk: `<g fill="${c}"><path d="M56 110q18-20 30 0t-8 28t-22-28M110 70q20-10 26 8t-16 18t-10-26M108 146q22-12 30 6t-18 20t-12-26"/></g>`, altin: `<path d="M100 84l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#f8f1e4" stroke="#1f1c52" stroke-width="4"/>`,
    ejder: `<path ${s} d="M64 84q12 16 24 0q12 16 24 0q12 16 24 0M46 118q13 16 27 0q13 16 27 0q13 16 27 0q13 16 27 0M50 152q12 16 25 0q12 16 25 0q12 16 25 0q12 16 25 0"/>`,
    yanki: `<g ${s}><circle cx="100" cy="122" r="12"/><circle cx="100" cy="122" r="28"/><circle cx="100" cy="122" r="44"/></g>`, guguk: `<path ${s} d="M54 92L146 92M42 124H158M48 156H152"/>`}[k];
}
const CR = ['M108 16l-8 20 14 10-10 18', 'M172 116l-22 6-6 16-20-4 4 18', 'M28 118l22 10 2 18 20-2 10 18', 'M104 64l-14 18 16 14-12 22 18 12'];
// elle kesilmiş kalıp gibi hafif yamuk kontur; renk baskısı konturdan biraz kayık
const OUT = 'M99 15C122 12 141 37 155 66C168 92 175 112 173 135C172 180 141 208 101 210C57 211 28 181 27 134C26 108 36 82 48 60C62 33 78 17 99 15Z';
function eggG(k, cr = 0) { const c = COL[k], g = 'g' + gid++; return `<defs><clipPath id="${g}"><path d="${OUT}"/></clipPath><pattern id="${g}p" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="5" cy="5" r="2.6" fill="${k === 'ejder' ? '#d92f58' : c[1]}"/></pattern></defs><path d="${OUT}" fill="${c[0]}" transform="translate(-5 4)"/><g clip-path="url(#${g})"><path d="M150 20Q168 120 92 214L190 214V20Z" fill="url(#${g}p)" opacity=".75"/></g>${mark(k, c[1])}<path d="M52 92q8-26 24-42M47 112l1-6" fill="none" stroke="${c[2]}" stroke-width="8" stroke-linecap="round"/><path d="${OUT}" fill="none" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/><g fill="none" stroke="${k === 'yanki' ? '#f8f1e4' : K}" stroke-width="6" stroke-linejoin="bevel">${CR.slice(0, cr).map(p => `<path d="${p}"/>`).join('')}</g>`; }
const eggS = k => `<svg viewBox="16 6 168 212" aria-hidden="true">${eggG(k)}</svg>`;
const NF = (() => { let h = '<path d="M-24 200Q-14 256 50 260H150Q214 256 224 200Q170 232 100 232T-24 200Z" fill="#ffc93a" transform="translate(-4 3)"/><g fill="none" stroke-linecap="round">'; for (let i = 0; i < 46; i++) { const x = -20 + i * 4.9, e = Math.sin(Math.PI * (i + .5) / 46), y = 206 + 24 * e + i * 11 % 17 * e, l = 15 + i * 7 % 17; h += `<path d="M${x} ${y.toFixed(1)}q${l / 2} ${i % 3 ? 9 : -8} ${l} ${i % 2 ? 11 : -6}" stroke="${[K, '#f7904a', K, '#f8f1e4'][i % 4]}" stroke-width="${3 + i % 3}"/>`; } return h + '<path d="M-24 200Q-14 256 50 260H150Q214 256 224 200" stroke="' + K + '" stroke-width="5"/></g>'; })();
const nest = (inner, cls = '') => `<svg class="nest ${cls}" viewBox="-30 0 260 264" aria-hidden="true"><ellipse cx="100" cy="206" rx="122" ry="30" fill="#f7904a" stroke="${K}" stroke-width="5"/><ellipse cx="100" cy="200" rx="104" ry="20" fill="${K}"/><g class="egg">${inner}</g>${NF}</svg>`;
const broke = k => { const c = COL[k]; return `<ellipse cx="100" cy="196" rx="76" ry="17" fill="#f8f1e4" stroke="${K}" stroke-width="4"/><ellipse cx="96" cy="186" rx="28" ry="19" fill="${k === 'curuk' ? '#8a7d22' : '#ffc93a'}"/><ellipse cx="88" cy="180" rx="8" ry="5" fill="#fff" /><path d="M22 150l16 14 12-16 14 18 12-12 4 38Q44 222 22 150Z" fill="${c[0]}" stroke="${K}" stroke-width="5"/><path d="M178 142l-14 16-14-14-10 20-14-10-2 38Q164 220 178 142Z" fill="${c[0]}" stroke="${K}" stroke-width="5"/>`; };
const chick = k => { const c = k === 'koy' ? ['#ffc93a', '#f7904a'] : COL[k]; return `<g stroke="${K}" stroke-width="5" stroke-linejoin="round"><path d="M92 34l8-22 8 20" fill="${c[1]}"/><circle cx="100" cy="74" r="44" fill="${c[0]}"/><ellipse cx="100" cy="150" rx="64" ry="54" fill="${c[0]}"/><path d="M42 134q-22 26 4 44q24-10 16-44zM158 134q22 26-4 44q-24-10-16-44z" fill="${c[1]}"/><circle cx="84" cy="70" r="7" fill="#1f1c52"/><circle cx="116" cy="70" r="7" fill="#1f1c52"/><path d="M88 82h24l-12 16z" fill="#f4607f"/></g>`; };
const coins = '<g stroke="#1f1c52" stroke-width="4" fill="#ffc93a">' + [[58, 192], [100, 196], [142, 192], [78, 172], [122, 172], [100, 152]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="25" ry="13"/>`).join('') + '</g>';
// hırsız tilki: gözünde maske, sırtında çuval
const FOX = `<svg class="fox" viewBox="0 0 160 220" aria-hidden="true" stroke="#1f1c52" stroke-width="3.5" stroke-linejoin="round"><path d="M100 128Q150 108 156 158T122 214Q92 210 90 172Z" fill="#8d89d6"/><path d="M104 130q8-16 22-12M118 158l12 10M130 184l10-8" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M44 210Q-4 196 8 128Q34 140 52 180Z" fill="#d9632a"/><path d="M8 128q-10 24 0 42q18-2 22-22q-8-14-22-20z" fill="#f8f1e4"/><path d="M40 216q-4-88 40-96t42 96z" fill="#f7904a"/><path d="M62 134q18 14 36 0q6 44-18 78q-24-34-18-78z" fill="#f8f1e4"/><path d="M34 52L28 4L66 34ZM126 52L132 4L94 34Z" fill="#d9632a"/><path d="M41 42L37 19L57 33ZM119 42L123 19L103 33Z" fill="#1f1c52"/><path d="M26 66Q34 26 80 26T134 66Q122 96 80 126Q38 96 26 66Z" fill="#f7904a"/><path d="M26 72Q52 72 80 126Q38 102 26 72ZM134 72Q108 72 80 126Q122 102 134 72Z" fill="#f8f1e4"/><path d="M24 60Q50 44 80 58Q110 44 136 60Q132 84 106 82Q88 80 80 72Q72 80 54 82Q28 84 24 60Z" fill="#2a2768"/><ellipse cx="54" cy="67" rx="11" ry="8" fill="#f8f1e4" stroke="none"/><ellipse cx="106" cy="67" rx="11" ry="8" fill="#f8f1e4" stroke="none"/><circle cx="50" cy="68" r="4.5" fill="#1f1c52" stroke="none"/><circle cx="102" cy="68" r="4.5" fill="#1f1c52" stroke="none"/><ellipse cx="80" cy="119" rx="9" ry="7" fill="#1f1c52"/><circle cx="108" cy="146" r="10" fill="#f7904a"/></svg>`;
const ic = (p, x = '') => `<svg viewBox="-1 -1 42 42" aria-hidden="true" stroke="#1f1c52" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}${x}</svg>`;
const B = '#433f92', Y = '#ffc93a', R = '#f4607f', W = '#c8652a', N = 'fill="none" stroke-width="3"';
const IC = {
  yastik: `<path d="M5 13q15-6 30 0q-3 9 0 17q-15 5-30 0q3-8 0-17z" fill="${Y}"/><path ${N} stroke="${W}" d="M12 18l5 3M20 16l4 4M15 26l5-2M26 24l4 2"/>`, soba: `<path d="M9 14h22v20H9z" fill="#433f92"/><path d="M17 4h6v10h-6z" fill="#8d89d6"/><path d="M14 20h12v9H14z" fill="${R}"/><path d="M17 29q0-6 3-8q3 2 3 8z" fill="${Y}"/>`,
  kahve: `<path d="M7 14h20v10q0 8-10 8T7 24z" fill="${R}"/><path ${N} stroke="${R}" d="M27 17q7 0 6 5t-7 4"/><path ${N} stroke="${B}" d="M13 10q-2-3 0-5M20 10q-2-3 0-5"/>`, fener: `<path d="M12 12h16l3 20H9z" fill="${Y}"/><path d="M10 32h20v4H10zM13 8h14v4H13z" fill="${B}"/><path ${N} stroke="${B}" d="M15 8q5-8 10 0"/>`,
  tava: `<circle cx="16" cy="22" r="12" fill="#433f92"/><path stroke="${W}" stroke-width="5" d="M26 14l9-8"/><ellipse cx="16" cy="22" rx="8" ry="7" fill="#f8f1e4"/><circle cx="16" cy="22" r="3.5" fill="${Y}"/>`, acele: `<path d="M10 5h20v4H10zM10 31h20v4H10z" fill="${W}"/><path d="M12 9h16q0 7-6 11q6 4 6 11H12q0-7 6-11q-6-4-6-11z" fill="#cfcdf4"/><path d="M15 31q0-5 5-7q5 2 5 7zM16 14h8l-4 5z" fill="${Y}"/>`,
  sabir: `<path d="M8 32q-4-12 6-18t18 2t2 16z" fill="#a7a3e8"/><path ${N} stroke="#1f1c52" d="M14 22l5 3 2-5"/>`, tuz: `<path d="M12 14h16l3 20H9z" fill="#cfcdf4"/><path d="M12 14q0-9 8-9t8 9z" fill="#8d89d6"/><g fill="#f8f1e4"><circle cx="17" cy="10" r="1.5"/><circle cx="23" cy="10" r="1.5"/></g><path d="M11 24h18l2 10H9z" fill="#f8f1e4"/>`,
  mum: `<path d="M14 18h12v16H14z" fill="#f8f1e4" stroke="${B}" stroke-width="2"/><path d="M20 3q6 7 0 12q-6-5 0-12z" fill="${R}"/><path d="M8 34h24v3H8z" fill="${W}"/>`, kumes: `<path stroke="${W}" stroke-width="4" d="M10 4v32M30 4v32M10 12h20M10 22h20M10 32h20"/>`,
  kumbara: `<path d="M12 12h16q9 12 4 24H8q-5-12 4-24z" fill="${Y}"/><path d="M12 12l-3-7h22l-3 7z" fill="${W}"/><path ${N} stroke="${W}" d="M16 24l8 0M20 20v8"/>`, faiz: `<path d="M6 18L20 5l14 13v17H6z" fill="${R}"/><path d="M14 22h12v13H14z" fill="${Y}"/>`,
  kabuk: `<path ${N} stroke="${B}" d="M8 5q0 16 12 16T32 5"/><path d="M12 24l4 3 4-4 4 4 4-3q2 12-8 12t-8-12z" fill="${Y}"/>`, seri: `<g fill="${R}">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${20 + 11 * Math.cos(i * .785)}" cy="${17 + 11 * Math.sin(i * .785)}" r="4"/>`).join('')}</g><path ${N} stroke="${Y}" d="M20 30v7"/>`,
  mahalle: `<path d="M5 8h30l-2 9H7z" fill="${R}"/><path d="M12 8h5l-1 9h-5zM23 8h5l2 9h-5z" fill="#f8f1e4"/><path d="M8 24h24v11H8z" fill="${W}"/><path stroke="${W}" stroke-width="3" d="M9 17v8M31 17v8"/>`, isilti: `<circle cx="17" cy="17" r="10" fill="#cfcdf4" stroke="${B}" stroke-width="4"/><path stroke="${W}" stroke-width="5" d="M25 25l9 9"/>`,
  kasik: `<ellipse cx="14" cy="12" rx="8" ry="9" fill="${Y}"/><path stroke="${Y}" stroke-width="5" d="M18 18l14 17"/>`, dolap: `<path d="M8 4h24v32H8z" fill="#cfcdf4"/><path ${N} stroke="${B}" d="M8 16h24M13 9v3M13 21v6"/>`,
  koruk: `<path d="M4 20L26 6v28z" fill="${W}"/><path ${N} stroke="${Y}" d="M14 16v8M20 12v16"/><path d="M26 17h10v6H26z" fill="#8d89d6"/>`, kulucka: `<path d="M5 24q0-16 15-16t15 16z" fill="#cfcdf4"/><path d="M4 24h32v10H4z" fill="${B}"/><ellipse cx="20" cy="19" rx="5" ry="6" fill="${Y}"/>`,
  pazarlik: `<path d="M5 24q0-14 16-14t13 14z" fill="#8d89d6"/><path d="M4 24h32q2 5-6 5H8q-5 0-4-5z" fill="#433f92"/>`, eldiven: `<path d="M12 34V14q0-9 8-9t8 9v2q6-4 7 1t-7 10v7z" fill="${R}"/><path d="M11 30h18v6H11z" fill="#f8f1e4"/>`,
  tek: `<path d="M6 12h28v22H6z" fill="${W}"/><path ${N} stroke="${Y}" d="M6 19h28M6 27h28M12 12v22M28 12v22"/>`, ikizler: `<path d="M5 16h30l-4 14H9z" fill="${W}"/><path ${N} stroke="${B}" d="M6 30q14 9 28 0"/><circle cx="15" cy="13" r="5" fill="${Y}"/><circle cx="25" cy="13" r="5" fill="${Y}"/>`,
  koku: `<path d="M20 4q1 7 8 12t2 16q-10 6-20 0t2-16t8-12z" fill="#f8f1e4" stroke="#8d89d6" stroke-width="2.5"/><path ${N} stroke="#8d89d6" d="M20 12v20"/>`, saat: `<path d="M6 16L20 4l14 12v16H6z" fill="${W}"/><circle cx="20" cy="20" r="7" fill="#f8f1e4"/><path ${N} stroke="${B}" d="M20 16v4l3 2M14 32v5M26 32v5"/>`,
  ari: `<path d="M12 8h16q4 6 6 12t-4 14H10q-6-8-4-14t6-12z" fill="${Y}"/><path ${N} stroke="${W}" d="M9 15h22M6 22h28M7 29h26"/><circle cx="20" cy="25" r="3" fill="#1f1c52"/>`, kedi: `<path d="M8 16L8 4l8 6h8l8-6v12q2 18-12 18T8 16z" fill="#1f1c52"/><path d="M12 18l6 2-4 3zM28 18l-6 2 4 3z" fill="${Y}"/><path d="M18 26h4l-2 2z" fill="#f4607f"/>`,
  nazar: `<circle cx="20" cy="20" r="16" fill="#433f92"/><circle cx="20" cy="20" r="10" fill="#f8f1e4"/><circle cx="20" cy="20" r="6.5" fill="#a7a3e8"/><circle cx="20" cy="20" r="3" fill="#1f1c52"/>`, sigorta: `<path ${N} stroke="${B}" stroke-width="4" d="M12 18v-5q0-8 8-8t8 8v5"/><path d="M8 18h24v17H8z" fill="${Y}"/><circle cx="20" cy="25" r="3" fill="#1f1c52"/><path d="M19 26h2v5h-2z" fill="#1f1c52"/>`
};
const icon = k => ic(IC[k]);

/* ---- ekranlar ---- */
const btn = (a, txt, cls = 'sm', off = false, x = '') => `<button class="${cls}" data-a="${a}" ${off ? 'disabled' : ''} ${x}>${txt}</button>`;
function menu() {
  const live = S && (S.phase === 'day' || S.phase === 'shop'), done = M.daily[today()];
  return `<main class="page menu"><h1>${t('name')}</h1><div class="hero" style="position:relative">${nest(eggG('altin', 1))}${FOX}</div><p>${t('tag')}</p><div class="col">
  ${live ? btn('cont', `${t('cont')}<small>${t('day')} ${S.day}${S.daily ? ', ' + t('daily').toLocaleLowerCase(M.lang ? 'en' : 'tr') : ''}</small>`, 'big') : ''}${btn('setup', t('newg'), live ? 'big t' : 'big')}
  ${btn('daily', `${t('daily')}<small>${done ? L([`Bugün ${done.day}. güne ulaştın`, `You reached day ${done.day} today`]) : L(['Bugün herkese aynı yumurtalar', 'Same eggs for everyone today'])}</small>`, 'big y')}
  ${canAdd ? btn('m:add', L(['Telefonuna ekle', 'Add to your phone']), 'big t') : ''}<div class="r c">${btn('m:how', t('how'))}${btn('m:coll', t('coll'))}${btn('m:opt', t('opt'))}${btn('lang', t('lang'))}</div></div></main>`;
}
const openDeck = k => k === 'koy' || (k === 'kis' ? M.bestDay >= 6 : M.wins > 0);
function setup() {
  return `<main class="page"><div class="sheet"><h2>${t('choose')}</h2><div class="g">${Object.keys(G.DECKS).map(k => { const D = G.DECKS[k], ok = openDeck(k), n = {}; D.e.forEach(e => n[e] = (n[e] || 0) + 1);
    return `<button class="card pick ${M.base === k ? 'on' : ''}" data-a="base:${k}" aria-pressed="${M.base === k}" ${ok ? '' : 'disabled'}>${eggS(D.e[0])}<b>${L(D.n)}</b><p>${ok ? Object.entries(n).map(([e, c]) => c + ' ' + L(G.EGGS[e].n)).join(', ') + (D.c.length ? ' + ' + L(G.CHARMS[D.c[0]].n) : '') : t('locked') + ': ' + (k === 'kis' ? L(['6. güne ulaş', 'reach day 6']) : L(['bir oyun kazan', 'win a game']))}</p></button>`; }).join('')}</div>
  <h2>${t('diff')}</h2><div class="r">${G.DIFF.map((x, i) => btn('diff:' + i, i + 1, 'sm' + (M.diff === i ? ' y on' : ''), i > M.open, `aria-pressed="${M.diff === i}" ${M.diff === i ? 'style="background:var(--straw);color:var(--ink)"' : ''} aria-label="${t('diff')} ${i + 1}"`)).join('')}<span>${L(G.DIFF[M.diff])}</span></div>
  ${M.open < 4 ? `<p>${L(['Kazandıkça bir üst zorluk açılır.', 'Each win unlocks the next difficulty.'])}</p>` : ''}${S && ['day', 'shop'].includes(S.phase) ? `<p>${t('lost')}</p>` : ''}
  <div class="r">${btn('start', t('start'), 'big')}${btn('menu', t('menu'), 'big t')}</div></div></main>`;
}
function itemRow() { return Array.from({length: G.SLOTS}, (_, i) => { const c = S.charms[i]; return c ? `<button class="it ${S.boss === 'kilit' && i === 0 ? 'off' : ''}" data-a="m:item:${i}" aria-label="${L(G.CHARMS[c.k].n)}: ${L(G.CHARMS[c.k].d)}">${icon(c.k)}${c.n ? `<span>+${d(c.n * .3)}</span>` : ''}</button>` : '<div class="it no"></div>'; }).join(''); }
function coach(x) {
  if (M.runs > 0 || S.day > 1) return '';
  if (!x) return S.d.done ? '' : L(['Bir yumurta seç. Aşağıda 5 yumurtan var.', 'Pick an egg. You have 5 below.']);
  if (x.h === 0) return L(['Isıt. İlk ısıtma her zaman güvenli.', 'Warm it. The first warm is always safe.']);
  if (x.h < 3) return L(['Isındıkça değeri ve çatlama riski artar.', 'Warmer means more value and more risk.']);
  return x.c || !S.lamps ? L(['İstediğin an satabilirsin.', 'You can sell at any time.']) : L(['Emin değil misin? Fener sıradaki 3 ısıtmayı gösterir.', 'Not sure? The lantern checks the next 3 warms.']);
}
function day() {
  const x = G.cur(S), w = x && x.h ? G.worth(S, x) : null, r = x ? G.riskAt(S, x) : 0, e = x && G.egg(S, x.id), paid = S.earned >= S.target;
  let head, sub, art;
  if (x) { head = w ? `${f(w.total)} ${t('coins')}` : `${L(G.EGGS[e.t].n)}`; sub = w ? `${t('v')} ${f(w.V)} × ${t('h')} ${d(w.M)}${w.X !== 1 ? ' × ' + d(w.X) : ''}` : L(G.EGGS[e.t].d); art = nest(eggG(e.t, [2, 4, 5, 7].filter(n => x.h >= n).length), anim);
    if (x.c) { const l = Math.max(0, x.c.at + x.c.n - x.h); sub += '<br>' + (x.c.all && l ? L([`Fener: sıradaki ${l} ısıtma güvenli`, `Lantern: next ${l} warm(s) are safe`]) : x.c.all ? L(['Fenerin gördüğü yer bitti', 'Beyond what the lantern saw']) : l ? L([`Fener: ${l} ısıtma güvenli, sonraki çatlatır`, `Lantern: ${l} safe, then it cracks`]) : L(['Fener: sıradaki ısıtma çatlatır!', 'Lantern: the next warm will crack it!'])); }
  } else if (note) { head = note.head; sub = note.sub; art = nest(note.art, anim); }
  else { head = `${t('day')} ${S.day}`; sub = t('pick'); art = nest('', ''); }
  const c = coach(x); if (c) sub = c + (w ? '<br>' + sub : '');
  if (flash) sub = flash + '<br>' + sub;
  const lk = x && x.h > 0;
  return `<main class="day"><div><div class="top">${btn('m:opt', t('menu'))}<div class="bar"><div><span>${t('day')} ${S.day}${S.endless ? '' : '/' + G.DAYS}</span><span>${f(S.earned)} / ${f(S.target)} ${t('coins')}</span></div><i><i style="width:${Math.min(100, 100 * S.earned / S.target)}%"></i></i></div>${btn('m:deck', t('basket'))}</div>
  ${S.boss ? `<div class="bossline">${L(G.BOSSES[S.boss].n)}: ${L(G.BOSSES[S.boss].d)}</div>` : ''}</div><div class="items">${itemRow()}</div>
  <div class="stage"><div class="say"><div class="num">${head}</div><p>${sub}</p></div>${art}${S.boss ? FOX : ''}</div>
  <div class="dock">${paid && !lk ? btn('end', `${t('endday')}<small>${t('per')}</small>`, 'big y') : ''}
  <div class="acts">${btn('warm', `${t('warm')}<small>${!x ? '&nbsp;' : S.boss === 'karanlik' ? t('hid') : t('risk') + (M.lang ? Math.round(r) + '%' : Math.round(r))}</small>`, 'big', !x)}${btn('sell', `${t('sell')}<small>${w ? f(w.total) + ' ' + t('coins') : '&nbsp;'}</small>`, 'big y', !w)}${btn('lamp', `${t('lamp')}<small>${S.lamps} ${t('left')}</small>`, 'big t', !x || !S.lamps || !!(x && x.c))}</div>
  <div class="hand">${S.hand.map((y, i) => { const g = G.egg(S, y.id); return `<button class="h ${i === S.cur ? 'on' : ''}" data-a="sel:${i}" ${lk ? 'disabled' : ''} aria-label="${L(G.EGGS[g.t].n)}, ${t('v')} ${G.EGGS[g.t].v + g.b}. ${L(G.EGGS[g.t].d)}">${eggS(g.t)}<span>${L(G.EGGS[g.t].n)} ${g.t === 'yanki' ? Math.max(8, S.lastV) + g.b : G.EGGS[g.t].v + g.b}</span></button>`; }).join('')}</div></div></main>`;
}
function shop() {
  const P = S.shop, tot = S.pay.reduce((a, r) => a + r[1], 0);
  return `<main class="page"><div class="sheet"><div class="r sp"><h1>${t('market')}</h1><span class="feed num">${S.feed} ${t('feed')}</span></div>
  <p>${S.insured ? L(['Yedek kilit tilkiyi durdurdu ve kırıldı. ', 'Your spare lock held the fox back and broke. ']) : ''}${L([`${S.day}. gün bitti, ${tot} yem kazandın`, `Day ${S.day} done, you earned ${tot} feed`])}: ${S.pay.map(r => L(PAY[r[0]]) + ' ' + r[1]).join(', ')}.</p>
  <div class="g">${P.items.map((it, i) => { const c = it.y === 'c', q = c ? G.CHARMS[it.k] : G.EGGS[it.k], p = G.price(S, it.cost), full = c && S.charms.length >= G.SLOTS;
    return `<div class="card ${it.sold ? 'dim' : ''}">${c ? `<div class="ic">${icon(it.k)}</div>` : eggS(it.k)}<b class="${c ? 'r' + q.r + 'x' : ''}">${L(q.n)}${c ? '' : L([' yumurta', ' egg'])}</b><p>${L(q.d)}${c ? '' : ` ${t('v')} ${q.v}.`}</p>${btn('buy:' + i, it.sold ? t('sold') : full ? t('full') : `${p} ${t('feed')}`, 'sm" style="background:var(--straw);color:var(--ink)', it.sold || full || S.feed < p, `aria-label="${L(q.n)}, ${p} ${t('feed')}"`)}</div>`; }).join('')}</div>
  <div class="r">${btn('roll', `${t('reroll')}, ${P.roll} ${t('feed')}`, 'sm', S.feed < P.roll)}${btn('m:up', `${t('up')}, ${P.up} ${t('feed')}`, 'sm', S.feed < P.up)}${btn('m:rm', `${t('rm')}, ${P.rm} ${t('feed')}`, 'sm', S.feed < P.rm || S.deck.length <= 5)}</div></div>
  <div class="sheet"><h2>${t('items')} ${S.charms.length}/${G.SLOTS}</h2>${S.charms.length ? `<div class="g">${S.charms.map((c, i) => `<div class="card"><div class="ic">${icon(c.k)}</div><b>${L(G.CHARMS[c.k].n)}${c.n ? ' +' + d(c.n * .3) : ''}</b><p>${L(G.CHARMS[c.k].d)}</p><div class="r">${btn('csell:' + i, `${t('sellit')} +${G.refund(c.k)}`, 'sm" style="background:var(--deep)')}</div></div>`).join('')}</div>` : `<p>${t('empty')}</p>`}</div>
  <div class="r">${btn('next', `${t('next')}<small>${t('rent')} ${f(G.target(S.day + 1, S.diff))} ${t('coins')}${(S.day + 1) % 3 ? '' : L([', tilki günü', ', fox day'])}</small>`, 'big')}${btn('m:deck', t('basket'), 'big t')}${btn('m:opt', t('menu'), 'big t')}</div></main>`;
}
function end() {
  const w = S.phase === 'won';
  return `<main class="page menu"><h1>${t(w ? 'won' : 'over')}</h1><div class="hero" style="position:relative">${w ? nest(chick('altin')) : nest(broke('koy'))}${FOX}</div><div class="col"><div class="sheet"><p>${w ? L(['12 gece boyunca kümesi korudun.', 'You kept the coop safe for 12 nights.']) : L([`${S.day}. gün ${f(S.target)} altın gerekiyordu, ${f(S.earned)} altında kaldın.`, `Day ${S.day} needed ${f(S.target)} coins, you made ${f(S.earned)}.`])}</p>
  <div class="stat">${[[S.day, t('day')], [f(S.st.best), L(['en iyi satış', 'best sale'])], [S.st.sold, L(['satış', 'sales'])], [S.st.crack, L(['çatlak', 'cracks'])]].map(a => `<div><span class="num">${a[0]}</span>${a[1]}</div>`).join('')}</div></div>
  ${w ? btn('endless', t('endless'), 'big y') : ''}${btn('setup', t('again'), 'big')}<div class="r c">${S.daily ? btn('copy', app ? L(['Sonucu paylaş', 'Share result']) : t(note === 'copied' ? 'copied' : 'copy')) : ''}${btn('menu', t('menu'))}</div></div></main>`;
}
function deckCards(a) { return `<div class="g">${S.deck.slice().sort((x, y) => x.t < y.t ? -1 : x.t > y.t ? 1 : y.b - x.b).map(e => { const q = G.EGGS[e.t]; return `<${a ? `button data-a="${a}:${e.id}"` : 'div'} class="card ${a ? 'pick' : ''}">${eggS(e.t)}<b>${L(q.n)} ${q.v + e.b}</b><p>${L(q.d)}</p></${a ? 'button' : 'div'}>`; }).join('')}</div>`; }
function dialog() {
  const [k, i] = modal.split(':'); let h = '', b = '';
  if (k === 'askd') { h = t('daily'); b = `<p>${t('lost')}</p><div class="r">${btn('daily', t('start'), 'big')}</div>`; }
  if (k === 'add') { h = L(['Uygulama olarak ekle', 'Add as an app']); b = `<ol style="margin:0;padding-left:22px">${L(ios ? [['Bu sayfayı Safari\'de aç.', 'Paylaş düğmesine dokun (yukarı oklu kare). Göremiyorsan önce ⋯ menüsüne bak.', '"Ana Ekrana Ekle" satırını seç.', '"Ekle"ye dokun, oyunu artık simgesinden aç.'], ['Open this page in Safari.', 'Tap Share (the square with an arrow). If you cannot see it, look in the ⋯ menu first.', 'Choose "Add to Home Screen".', 'Tap "Add", then open the game from its icon.']] : [['Tarayıcının ⋮ menüsünü aç.', '"Ana ekrana ekle" veya "Uygulamayı yükle" seçeneğine dokun.', 'Oyunu artık simgesinden aç.'], ['Open the browser ⋮ menu.', 'Tap "Add to Home screen" or "Install app".', 'Open the game from its icon.']]).map(x => `<li>${x}</li>`).join('')}</ol><p>${L(['Eklemeden önce oynadıysan ilerlemen uygulamaya taşınmayabilir.', 'Progress made before adding may not carry over.'])}</p>`; }
  if (k === 'how') { h = t('how'); b = `<ul>${L([
    ['Her gün 5 yumurta gelir. Satıp akşama kadar çit parasını çıkarmalısın.', 'Isıt: değer artar, çatlama riski de artar. Çatlayan yumurta para vermez.', 'Kazanç = Değer × Isı × çarpanlar.', '8 ısıtmaya dayanan yumurtadan civciv çıkar ve iki kat öder.', 'Fener, sıradaki 3 ısıtmanın kaçının güvenli olduğunu kesin söyler. Hakkın sınırlı.', 'Çit parasını çıkarınca günü erken bitir: kalan her yumurta 1 yem kazandırır.', 'Yemle pazardan eşya ve yumurta al. Birbirini güçlendirenleri topla.', 'Her üçüncü gün tilki gündüzden dolanır ve işini zorlaştırır. 12. geceyi atlatırsan pes eder.', 'Riskler hilesizdir: yazan yüzde neyse odur.'],
    ['You get 5 eggs a day. Sell them to pay for the fence before nightfall.', 'Warm: value goes up and so does the crack risk. A cracked egg pays nothing.', 'Payout = Value × Heat × multipliers.', 'An egg that survives 8 warms hatches and pays double.', 'The lantern tells you exactly how many of the next 3 warms are safe. Uses are limited.', 'Once the fence is paid for, end the day early: each egg left gives 1 feed.', 'Spend feed at the market on items and eggs. Collect ones that boost each other.', 'Every third day the fox prowls by and makes things harder. Survive night 12 and it gives up.', 'The odds are honest: the percentage shown is the real one.']]).map(x => `<li>${x}</li>`).join('')}</ul><p>${L(['Klavye: 1-5 yumurta seç, Boşluk ısıt, S sat, F fener, E günü bitir.', 'Keyboard: 1-5 pick egg, Space warm, S sell, F lantern, E end day.'])}</p>`; }
  if (k === 'opt') { h = t('opt'); b = `<div class="r">${btn('mute', `${t('snd')}: ${t(M.mute ? 'off' : 'on')}`)}${btn('music', `${L(['Müzik', 'Music'])}: ${t(M.music ? 'on' : 'off')}`)}${app ? btn('buzz', `${L(['Titreşim', 'Vibration'])}: ${t(M.buzz ? 'on' : 'off')}`) : ''}${btn('lang', t('lang'))}${btn('m:how', t('how'))}${document.fullscreenEnabled ? btn('fs', L(['Tam ekran', 'Full screen'])) : ''}</div>${scr === 'game' ? `<div class="r">${btn('menu', t('quit'))}</div>` : `<div class="r">${btn('wipe', t(sure ? 'sure' : 'wipe'))}</div>`}`; }
  if (k === 'deck') { h = `${t('basket')} (${S.deck.length})`; b = deckCards(''); }
  if (k === 'up') { h = t('up'); b = `<p>${t('upd')} ${S.shop.up} ${t('feed')}.</p>` + deckCards('up'); }
  if (k === 'rm') { h = t('rm'); b = `<p>${t('rmd')} ${S.shop.rm} ${t('feed')}.</p>` + deckCards('rm'); }
  if (k === 'item') { const c = S.charms[+i], q = G.CHARMS[c.k]; h = L(q.n); b = `<div class="ic" style="width:80px;background:var(--cream);border-radius:14px;padding:6px">${icon(c.k)}</div><p>${L(q.d)}</p>${c.n ? `<p>+${d(c.n * .3)} ${t('h')}</p>` : ''}`; }
  if (k === 'coll') { h = t('coll'); b = `<div class="stat">${[[M.runs, L(['oyun', 'games'])], [M.wins, L(['galibiyet', 'wins'])], [M.bestDay, L(['en ileri gün', 'furthest day'])], [f(M.bestSale), L(['en iyi satış', 'best sale'])]].map(a => `<div><span class="num">${a[0]}</span>${a[1]}</div>`).join('')}</div>
    <h3>${L(['Başarımlar', 'Achievements'])} ${M.ach.length}/${Object.keys(ACH).length}</h3><div class="g">${Object.entries(ACH).map(([a, x]) => `<div class="card ${M.ach.includes(a) ? 'on' : 'dim'}"><b>${L(x[0])}</b><p>${L(x[1])}</p></div>`).join('')}</div>
    <h3>${L(['Eşyalar', 'Items'])} ${M.seen.length}/${Object.keys(G.CHARMS).length}</h3><div class="g">${Object.keys(G.CHARMS).map(c => M.seen.includes(c) ? `<div class="card"><div class="ic">${icon(c)}</div><b>${L(G.CHARMS[c].n)}</b><p>${L(G.CHARMS[c].d)}</p></div>` : `<div class="card dim"><div class="ic"></div><b>?</b><p>${L(['Henüz almadın', 'Not found yet'])}</p></div>`).join('')}</div>`; }
  return `<div id="modal" role="dialog" aria-modal="true" aria-label="${h}"><div class="sheet"><div class="r sp"><h2>${h}</h2>${btn('close', t('close'))}</div>${b}</div></div>`;
}
function render() {
  const a = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null, sc = $('modal') ? $('modal').firstChild.scrollTop : 0;
  gid = 0; document.documentElement.lang = M.lang ? 'en' : 'tr'; document.title = t('name');
  const body = scr === 'menu' ? menu() : scr === 'setup' ? setup() : S.phase === 'day' ? day() : S.phase === 'shop' ? shop() : end();
  $('app').innerHTML = `<div ${modal ? 'inert' : ''} style="display:grid">${body}</div>` + (modal ? dialog() : '');
  $('skyp').setAttribute('fill', scr === 'game' && S.boss ? '#ff9db0' : '#f8f1e4');
  if (modal) { $('modal').firstChild.scrollTop = sc; }
  const el = a && document.querySelector(`[data-a="${a}"]:not(:disabled)`), inM = el && (!modal || $('modal').contains(el));
  if (inM) el.focus({preventScroll: true}); else if (modal) $('modal').querySelector('button').focus({preventScroll: true});
  anim = ''; flash = '';
}

/* ---- eylemler ---- */
function ach(k) { if (!M.ach.includes(k)) { M.ach.push(k); $('live').textContent = L(ACH[k][0]); return true; } return false; }
function after(ev) { // motordan dönen olayı sese, metne ve istatistiğe çevir
  if (!ev) return;
  const got = [];
  if (ev.e === 'warm') { anim = 'a-warm'; const x = G.cur(S); snd('isit', x.h); if (ev.saved) { flash = L(['Nazar boncuğu çatlağı önledi!', 'The evil eye bead stopped a crack!']); $('live').textContent = flash; snd('al'); } }
  if (ev.e === 'lamp') snd('fener');
  if (ev.e === 'crack') { anim = 'a-crack'; snd('catla'); note = {head: ev.pay ? `+${f(ev.pay)} ${t('coins')}` : L(['Çatladı!', 'Cracked!']), sub: ev.pay ? L(['Çatladı ama para verdi.', 'It cracked but still paid.']) : L(['Bu yumurta para vermedi.', 'This egg paid nothing.']), art: broke(ev.t)}; }
  if (ev.e === 'sell' || ev.e === 'hatch') {
    const h = ev.e === 'hatch'; anim = h ? 'a-hatch' : 'a-sell'; snd(h ? 'civciv' : 'sat');
    note = {head: `+${f(ev.pay)} ${t('coins')}`, sub: h ? L(['Civciv çıktı, yüksek fiyata satıldı!', 'It hatched and sold for more!']) : ev.had ? L([`${ev.had} ısıtma daha dayanırdı.`, `It would have survived ${ev.had} more.`]) : L(['Tam zamanında! Bir sonraki çatlatırdı.', 'Just in time! The next warm would have cracked it.']), art: h ? chick(ev.t) : coins};
    M.bestSale = Math.max(M.bestSale, ev.pay); if (h) got.push('hatch'); if (ev.pay >= 200) got.push('s200'); if (ev.pay >= 1000) got.push('s1000');
  }
  if (ev.end) {
    M.bestDay = Math.max(M.bestDay, S.day);
    if (!ev.end.lost) { if (!ev.end.won) snd('gun'); if (S.d.crack >= 4) got.push('crack4'); if ((S.pay.find(r => r[0] === 'left') || [0, 0])[1] >= 3) got.push('early'); if (S.day >= 15) got.push('day15'); }
    else snd('kaybet');
    if (ev.end.won) { M.wins++; if (S.diff >= M.open) M.open = Math.min(4, S.diff + 1); got.push('win'); if (S.diff === 4) got.push('hard'); snd('kazan'); }
    if ((ev.end.lost || ev.end.won) && !S.counted) { S.counted = true; M.runs++; }
    if (S.daily && (ev.end.lost || ev.end.won)) M.daily = {[S.daily]: {day: Math.max(S.day, (M.daily[S.daily] || {day: 0}).day), best: S.st.best}};
    lock = Date.now() + 500; note = null;
  }
  if (S.charms.length === 5) got.push('full');
  const names = got.filter(ach).map(k => L(ACH[k][0]));
  if (names.length && note && note.sub) note.sub += `<br>${L(['Başarım', 'Achievement'])}: ${names.join(', ')}`;
}
function begin(o) { S = G.create(o); for (const c of S.charms) if (!M.seen.includes(c.k)) M.seen.push(c.k); scr = 'game'; note = null; modal = null; }
function act(a) {
  const [k, i] = a.split(':'), n = +i;
  if (scr === 'game' && Date.now() < lock && k !== 'close') return; // ekran değişirken çift basış
  if (k === 'm') { modal = a.slice(2); sure = false; }
  else if (k === 'close') { modal = null; sure = false; }
  else if (k === 'cont') { scr = 'game'; note = null; }
  else if (k === 'setup') { if (!openDeck(M.base)) M.base = 'koy'; M.diff = Math.min(M.diff, M.open); scr = 'setup'; }
  else if (k === 'menu') { scr = 'menu'; modal = null; note = null; }
  else if (k === 'base') { if (openDeck(i)) M.base = i; }
  else if (k === 'diff') { if (n <= M.open) M.diff = n; }
  else if (k === 'start') begin({seed: Math.floor(Math.random() * 2 ** 31), deck: M.base, diff: M.diff});
  else if (k === 'daily') { if (S && S.daily === today() && ['day', 'shop'].includes(S.phase)) { scr = 'game'; note = null; } else if (S && ['day', 'shop'].includes(S.phase) && modal !== 'askd') modal = 'askd'; else begin({seed: G.hash('tilki' + today()), daily: today()}); }
  else if (k === 'mute') { M.mute = !M.mute; snd('al'); tune(); }
  else if (k === 'buzz') { M.buzz = !M.buzz; if (M.buzz) native('titre', 'sat'); }
  else if (k === 'music') { M.music = !M.music; tune(); }
  else if (k === 'fs') { const q = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (q) q.catch(() => {}); }
  else if (k === 'lang') { M.lang = 1 - M.lang; note = null; }
  else if (k === 'wipe') { if (!sure) sure = true; else { const l = M.lang; try { localStorage.removeItem(KEY); } catch (e) {} native('sil', ''); M = {lang: l, mute: M.mute, music: M.music, buzz: M.buzz, runs: 0, wins: 0, open: 0, bestDay: 0, bestSale: 0, daily: {}, seen: [], ach: [], base: 'koy', diff: 0}; S = null; modal = null; sure = false; } }
  else if (k === 'copy') { const s = `${t('name')} ${S.daily}\n${t('day')} ${S.day}/${G.DAYS}, ${L(['en iyi satış', 'best sale'])} ${f(S.st.best)}`; if (app) { native('paylas', s); return; } navigator.clipboard.writeText(s).then(() => { note = 'copied'; render(); }, () => { $('live').textContent = s; }); return; }
  else if (scr !== 'game' || !S) return;
  else if (k === 'sel') after(G.select(S, n));
  else if (k === 'warm') { const x = G.warm(S); if (x && x.e !== 'crack') note = null; after(x); }
  else if (k === 'sell') after(G.sell(S));
  else if (k === 'lamp') after(G.lamp(S));
  else if (k === 'end') after(G.finishEarly(S));
  else if (k === 'buy') { const it = S.shop && S.shop.items[n], e = G.buy(S, n); if (e) { snd('al'); if (it.y === 'c' && !M.seen.includes(it.k)) M.seen.push(it.k); after(e); } }
  else if (k === 'csell') { if (G.sellCharm(S, n)) snd('birak'); }
  else if (k === 'roll') { if (G.reroll(S)) snd('karistir'); }
  else if (k === 'up') { if (G.upgrade(S, n)) snd('al'); if (S.feed < S.shop.up) modal = null; }
  else if (k === 'rm') { if (G.remove(S, n)) snd('birak'); if (S.feed < S.shop.rm || S.deck.length <= 5) modal = null; }
  else if (k === 'next') { if (G.next(S)) { note = null; scrollTo(0, 0); if (S.boss) snd('tilki'); } }
  else if (k === 'endless') { G.goEndless(S); note = null; }
  const ph = scr + (S ? S.phase : ''); if (ph !== act.ph) scrollTo(0, 0); act.ph = ph;
  save(); render();
}
addEventListener('pointerup', tune, {once: true}); addEventListener('keydown', tune, {once: true});
$('app').addEventListener('click', e => { if (e.target.id === 'modal') return act('close'); const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (modal) { if (e.key === 'Escape') act('close'); return; }
  if (scr !== 'game' || !S || S.phase !== 'day') return;
  const k = e.key.toLowerCase(); let a = null;
  if (k === ' ') a = 'warm'; else if (k === 's') a = 'sell'; else if (k === 'f') a = 'lamp'; else if (k === 'e') a = 'end'; else if (k >= '1' && k <= '5') a = 'sel:' + (k - 1);
  if (a) { e.preventDefault(); if (!e.repeat) act(a); }
});
function boot(o) { load(o && o.M ? o : null); if (o && o.scr === 'game' && S) scr = 'game'; render(); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({M, S, scr}));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
