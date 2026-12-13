/* Siteyi dist/ klasörüne derler: Tailwind CSS, ikonlar, yasal sayfalar, sitemap/robots, ayarlar.
   Kullanım: npm run build   (Vercel bunu otomatik çalıştırır) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const warnings = [];

const rd = (p) => fs.readFileSync(p, 'utf8');
const wr = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}

// ---- temizle + statik dosyalar
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, 'public'), OUT);
copyDir(path.join(SRC, 'js'), path.join(OUT, 'js'));
fs.copyFileSync(path.join(SRC, 'css/fonts.css'), (fs.mkdirSync(path.join(OUT, 'css'), { recursive: true }), path.join(OUT, 'css/fonts.css')));

// ---- fontlar
const FONT_DIRS = {
  cg: path.join(ROOT, 'node_modules/@fontsource/cormorant-garamond/files'),
  pj: path.join(ROOT, 'node_modules/@fontsource-variable/plus-jakarta-sans/files')
};
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
for (const w of ['500', '600', '700']) for (const s of ['latin', 'latin-ext'])
  fs.copyFileSync(path.join(FONT_DIRS.cg, `cormorant-garamond-${s}-${w}-normal.woff2`), path.join(OUT, `fonts/cormorant-garamond-${s}-${w}-normal.woff2`));
for (const s of ['latin', 'latin-ext'])
  fs.copyFileSync(path.join(FONT_DIRS.cg, `cormorant-garamond-${s}-500-italic.woff2`), path.join(OUT, `fonts/cormorant-garamond-${s}-500-italic.woff2`));
for (const s of ['latin', 'latin-ext'])
  fs.copyFileSync(path.join(FONT_DIRS.pj, `plus-jakarta-sans-${s}-wght-normal.woff2`), path.join(OUT, `fonts/plus-jakarta-sans-${s}-wght-normal.woff2`));

// ---- ikonlar (yalnızca kullanılanlar)
const used = new Set(['scale', 'thermometer', 'timer', 'mail', 'external-link']); // app.js / build.js içinde dinamik kullanılanlar
const scan = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) scan(p);
  else if (/\.(html|js)$/.test(e.name)) for (const m of rd(p).matchAll(/data-lucide="([a-z0-9-]+)"/g)) used.add(m[1]);
} };
scan(SRC);
const iconMap = {};
for (const name of used) {
  const f = path.join(ROOT, 'node_modules/lucide-static/icons', name + '.svg');
  if (!fs.existsSync(f)) { warnings.push(`İkon bulunamadı: ${name}`); continue; }
  const m = rd(f).match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  iconMap[name] = m[1].trim().replace(/\s*\n\s*/g, '');
}
wr(path.join(OUT, 'js/icons.js'), `(function(){var I=${JSON.stringify(iconMap)};
window.lucide={createIcons:function(){document.querySelectorAll('i[data-lucide]').forEach(function(el){
var n=el.getAttribute('data-lucide'),b=I[n];if(!b)return;
var s=document.createElementNS('http://www.w3.org/2000/svg','svg');
['xmlns:http://www.w3.org/2000/svg','width:24','height:24','viewBox:0 0 24 24','fill:none','stroke:currentColor','stroke-width:2','stroke-linecap:round','stroke-linejoin:round'].forEach(function(a){var i=a.indexOf(':');if(a.indexOf('xmlns')===0)return;s.setAttribute(a.slice(0,i),a.slice(i+1));});
s.setAttribute('class',el.getAttribute('class')||'');s.setAttribute('aria-hidden','true');s.innerHTML=b;el.parentNode.replaceChild(s,el);});}};})();`);

// ---- runtime config (tarayıcıya giden herkese açık ayarlar)
const sbOK = cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey;
if (sbOK && /service_role/i.test(cfg.supabase.anonKey)) throw new Error('service_role anahtarı buraya yazılamaz!');
wr(path.join(OUT, 'js/config.js'), 'window.VELORK_CONFIG=' + JSON.stringify({
  whatsapp: cfg.whatsapp, instagram: cfg.instagram, trendyolUrl: cfg.trendyolUrl || '',
  supabase: sbOK ? { url: cfg.supabase.url, anonKey: cfg.supabase.anonKey } : null
}) + ';');
if (!sbOK) warnings.push('Supabase bağlı değil: site gömülü örnek ürünleri gösterir, bülten formu gizlidir, panel siteyi etkilemez.');

// ---- Tailwind
execFileSync(process.execPath, [path.join(ROOT, 'node_modules/tailwindcss/lib/cli.js'),
  '-c', path.join(ROOT, 'tailwind.config.js'), '-i', path.join(SRC, 'css/input.css'), '-o', path.join(OUT, 'css/site.css'), '--minify'],
  { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });

// ---- alan adı / indeksleme
let site = (cfg.domain || '').replace(/\/+$/, '');
if (site && !/^https:\/\/[a-z0-9.-]+$/i.test(site)) throw new Error('domain "https://ornek.com" biçiminde olmalı (sonunda / olmadan).');
const indexable = !!site;
if (!indexable) warnings.push('Alan adı (domain) girilmemiş: site arama motorlarına KAPALI (noindex). Domain alınca site.config.json içine yaz.');
const robotsMeta = indexable ? '<meta name="robots" content="index,follow,max-image-preview:large">' : '<meta name="robots" content="noindex,nofollow">';
const canon = (p) => (indexable ? `<link rel="canonical" href="${site}${p}">` : '');

// ---- yer tutucu doldurma
const co = cfg.company || {};
const missing = new Set();
const todo = (label) => { missing.add(label); return `<span class="todo">[${esc(label)} girilmeli]</span>`; };
const val = (v, label) => (v && String(v).trim() ? esc(v) : todo(label));
const LABELS = { legalName: 'Firma unvanı', taxOffice: 'Vergi dairesi', taxNo: 'Vergi no', mersis: 'MERSİS no', address: 'Adres', email: 'E-posta', kep: 'KEP adresi' };
function fillLegal(html) {
  return html.replace(/\{\{company\.(\w+)\}\}/g, (_, k) => val(co[k], LABELS[k] || k))
    .replace(/\{\{phoneDisplay\}\}/g, esc(cfg.phoneDisplay))
    .replace(/\{\{paymentMethods\}\}/g, val(cfg.shop && cfg.shop.paymentMethods, 'Ödeme yöntemleri'))
    .replace(/\{\{deliveryDays\}\}/g, val(cfg.shop && cfg.shop.deliveryDays, 'Teslimat süresi (iş günü)'))
    .replace(/\{\{domainOrName\}\}/g, esc(site ? site.replace('https://', '') : 'VÉLORK Coffee'));
}

const updated = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
const layout = rd(path.join(SRC, 'layout.html'));
const pageList = [];
for (const f of (fs.existsSync(path.join(SRC, 'pages')) ? fs.readdirSync(path.join(SRC, 'pages')) : [])) {
  const slug = f.replace('.html', '');
  let body = rd(path.join(SRC, 'pages', f));
  const title = body.match(/<!--title: (.*?)-->/)[1], desc = body.match(/<!--desc: (.*?)-->/)[1];
  body = fillLegal(body.replace(/<!--(title|desc):.*?-->\n?/g, ''));
  pageList.push({ slug, title, desc, body });
}
const bodies = pageList.map((p) => p.body).join('\n');
const anyTodo = /class="todo"/.test(bodies);
const todoBox = anyTodo ? `<div style="background:#fff3b0;border:1px solid #d9b800;color:#5b4a00;padding:12px 16px;border-radius:12px;margin:16px 0;font-size:.85rem"><strong>Yayın öncesi uyarı:</strong> Sarı işaretli alanlar firma bilgileri girilmeden boş. Bu metin şablondur; yayına almadan önce bilgileri <code>site.config.json</code> içine girin ve bir hukukçuya onaylatın. Bu kutu bilgiler tamamlanınca kaybolur.</div>` : '';
for (const p of pageList) {
  wr(path.join(OUT, p.slug + '.html'), layout
    .replace(/\{\{TITLE\}\}/g, esc(p.title)).replace('{{DESC}}', esc(p.desc))
    .replace('{{ROBOTS_META}}', robotsMeta).replace('{{CANONICAL}}', canon('/' + p.slug))
    .replace('{{UPDATED}}', updated).replace('{{TODO_BOX}}', todoBox).replace('{{BODY}}', p.body));
}
wr(path.join(OUT, '404.html'), layout.replace(/\{\{TITLE\}\}/g, 'Sayfa bulunamadı').replace('{{DESC}}', '')
  .replace('{{ROBOTS_META}}', '<meta name="robots" content="noindex">').replace('{{CANONICAL}}', '')
  .replace('<p class="text-xs text-espresso/60 mt-1">Son güncelleme: {{UPDATED}}</p>', '').replace('{{TODO_BOX}}', '')
  .replace('{{BODY}}', '<p>Aradığınız sayfa bulunamadı. <a href="/">Ana sayfaya dönün</a> ya da <a href="https://wa.me/' + cfg.whatsapp + '">WhatsApp\'tan yazın</a>.</p>'));
if (anyTodo) warnings.push('Yasal sayfalarda eksik firma bilgisi var: ' + [...missing].join(', '));

// ---- ana sayfa
const wa = cfg.whatsapp;
const ty = cfg.trendyolUrl;
const jsonld = {
  '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'VÉLORK Coffee',
  description: 'Espresso, filtre kahve, Türk kahvesi, sıcak çikolata, salep ve bitki çayları. Perakende ve toptan satış.',
  telephone: '+' + wa, sameAs: ['https://instagram.com/' + cfg.instagram].concat(ty ? [ty] : [])
};
if (indexable) { jsonld.url = site + '/'; jsonld.image = site + '/og.jpg'; }
let index = rd(path.join(SRC, 'index.html'));
index = index
  .replace('{{ROBOTS_META}}', robotsMeta).replace('{{CANONICAL}}', canon('/'))
  .replace('{{OG_URL}}', indexable ? `<meta property="og:url" content="${site}/">` : '')
  .replace('{{OG_IMAGE}}', indexable ? `<meta property="og:image" content="${site}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : '')
  .replace('{{JSONLD}}', JSON.stringify(jsonld).replace(/</g, '\\u003c'))
  .replace(/\{\{WA\}\}/g, wa).replace(/\{\{PHONE\}\}/g, esc(cfg.phoneDisplay)).replace(/\{\{IG\}\}/g, esc(cfg.instagram))
  .replace('{{YEAR}}', String(new Date().getFullYear()))
  .replace('{{TRENDYOL_BTN}}', ty ? `<a href="${esc(ty)}" target="_blank" rel="noopener noreferrer" class="px-4 h-10 rounded-full bg-cream/10 hover:bg-gold hover:text-forest-dark flex items-center gap-1.5 text-xs font-semibold transition"><i data-lucide="external-link" class="w-3.5 h-3.5"></i><span>Trendyol Mağaza</span></a>` : '')
  .replace('{{TRENDYOL_CART}}', ty ? `<a href="${esc(ty)}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-4 rounded-xl bg-white border border-forest/20 text-forest hover:bg-forest/5 transition font-semibold text-xs flex items-center justify-center gap-1.5"><span>Trendyol mağazamızdan satın al</span><i data-lucide="external-link" class="w-3.5 h-3.5 text-gold-dark"></i></a>` : '')
  .replace('{{FOOTER_EMAIL}}', co.email ? `<li class="flex items-center gap-2.5"><i data-lucide="mail" class="w-4 h-4 text-gold shrink-0"></i><a href="mailto:${esc(co.email)}" class="hover:text-white">${esc(co.email)}</a></li>` : '')
  .replace('{{FOOTER_COMPANY}}', co.legalName ? `<p>${[co.legalName, co.address, co.taxOffice && co.taxNo ? `${co.taxOffice} V.D. ${co.taxNo}` : '', co.mersis ? 'MERSİS ' + co.mersis : ''].filter(Boolean).map(esc).join(' · ')}</p>` : '');
wr(path.join(OUT, 'index.html'), index);

// ---- sitemap / robots / manifest
if (indexable) {
  const urls = ['/', ...pageList.map((p) => '/' + p.slug)];
  wr(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${site}${u === '/' ? '/' : u}</loc></url>`).join('\n') + '\n</urlset>\n');
  wr(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
} else {
  wr(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}
wr(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'VÉLORK Coffee', short_name: 'VÉLORK', lang: 'tr', start_url: '/', display: 'browser',
  background_color: '#F5F0E6', theme_color: '#133022',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }]
}));

console.log('\nBuild tamam → dist/');
if (warnings.length) { console.log('\nUYARILAR:'); warnings.forEach((w) => console.log(' • ' + w)); }
