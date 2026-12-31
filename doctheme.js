// ═════════════ 🎨 قوالب المستندات (1.15.0) ═════════════
// كل المستندات المطبوعة تُبنى من الكتل نفسها: ترويسة، وشريط العنوان، وخانات البيانات، والعناوين، والجداول، والتوقيعات.
// القالب يحدد الشكل فقط، فيتبدل الشكل دون أن يتغير نص المستند. الشكل واحد في المحرر والمعاينة والطباعة وPDF وWord.
// المستندات المحفوظة قبل هذا الإصدار لا يُغيَّر نصها: تُعرض وتُطبع بالقالب كما هي.

const DT_PALETTES = {
  teal:     { name: 'أخضر مزرق', band: '0B4A4F', h: '0E6B68', gold: 'C08A2B', bg: 'E8F3F2', line: 'BFD9D7', sub: 'F3DDB0', text: '26363A', muted: '5F7276' },
  navy:     { name: 'كحلي',      band: '1B2F4E', h: '24426E', gold: 'B0894A', bg: 'EAF0F7', line: 'C7D3E3', sub: 'E9D9B5', text: '1F2A37', muted: '5B6777' },
  burgundy: { name: 'عنابي',     band: '5A1F2B', h: '7A2A3A', gold: 'B8893C', bg: 'F6ECEE', line: 'E2C9CE', sub: 'F1DDB4', text: '33262A', muted: '6F5F63' },
  green:    { name: 'أخضر',      band: '1E4D2B', h: '2E6B3C', gold: 'A88532', bg: 'EBF4EC', line: 'C5DDC9', sub: 'EEDFB0', text: '25332A', muted: '5D6E61' },
  purple:   { name: 'بنفسجي',    band: '3B2A5C', h: '553D80', gold: 'B58A3E', bg: 'F0ECF7', line: 'D5CCE6', sub: 'F0DDB6', text: '2C2738', muted: '66607A' },
  gray:     { name: 'رمادي',     band: '33393F', h: '3F474F', gold: '8C7448', bg: 'EEF0F2', line: 'D3D7DB', sub: 'E4D6B8', text: '25292D', muted: '646B72' },
};
const DT_TEMPLATES = {
  asasi:  { name: 'الأساسي',   hint: 'مطابق لتقرير الإنجاز: شريط عنوان داكن وعناوين على خلفية فاتحة', pal: 'teal' },
  rasmi:  { name: 'رسمي هادئ', hint: 'ترويسة وسطها الشعار، وعنوان بين خطين، بلا خلفيات ملوّنة', pal: 'navy' },
  hadith: { name: 'حديث',      hint: 'شريط علوي، وخانات بيانات مستديرة، وجداول متناوبة الألوان', pal: 'teal' },
  mono:   { name: 'أبيض وأسود', hint: 'للطباعة بلا ألوان ولا تظليل: يوفّر الحبر ويوضح على أي طابعة', pal: null },
};
const DT_MONO = { band: '000000', h: '000000', gold: '000000', bg: 'FFFFFF', line: '000000', sub: '000000', text: '000000', muted: '333333' };
const dtTplOk = (t) => (DT_TEMPLATES[t] ? t : 'asasi');
const dtDefault = () => ({ tpl: dtTplOk(db.settings.docTpl), pal: db.settings.docPal || '' });
// القالب واللون الفعليان: لون المستند، ثم لون الإعدادات، ثم لون القالب الافتراضي
function dtResolve(o = {}) {
  const def = dtDefault(), tpl = dtTplOk(o.tpl || def.tpl);
  let pal = o.pal;
  if (!DT_PALETTES[pal]) pal = (!o.tpl || o.tpl === def.tpl) && DT_PALETTES[def.pal] ? def.pal : (DT_TEMPLATES[tpl].pal || 'teal');
  return { tpl, pal, P: tpl === 'mono' ? DT_MONO : DT_PALETTES[pal] };
}
const dtVars = (r) => Object.entries(r.P).filter(([k]) => k !== 'name').map(([k, v]) => `--dt-${k}:#${v}`).join(';');
const dtAttrs = (o) => { const r = dtResolve(o); return `class="dt dt-${r.tpl}" style="${dtVars(r)}" data-tpl="${r.tpl}" data-pal="${r.pal}"`; };

// ───── CSS القوالب (المحرر والمعاينة والطباعة وPDF) ─────
const DT_CSS = `
@font-face{font-family:Tajawal;src:url(fonts/Tajawal-Regular.ttf) format('truetype');font-weight:400}
@font-face{font-family:Tajawal;src:url(fonts/Tajawal-Bold.ttf) format('truetype');font-weight:700}
.dt{font-family:Tajawal,'Segoe UI',Tahoma,sans-serif;font-size:12pt;line-height:1.5;color:var(--dt-text);direction:rtl;text-align:right}
.dt p{margin:0 0 4pt}
.dt ul,.dt ol{margin:0 0 6pt;padding-right:18pt;padding-left:0}
.dt li{margin:0 0 1pt}
.dt table{border-collapse:collapse;width:100%;margin:4pt 0 8pt}
.dt td,.dt th{padding:4pt 8pt;vertical-align:middle;border:none}
.dt th{font-weight:700;text-align:right}
.dt h1{font-size:20pt;font-weight:700;margin:6pt 0;color:var(--dt-h);line-height:1.35}
.dt h2{font-size:15pt;font-weight:700;margin:11pt 0 5pt;color:var(--dt-h);line-height:1.4}
.dt h3{font-size:12.5pt;font-weight:700;margin:9pt 0 4pt;color:var(--dt-gold)}
.dt hr{border:none;border-top:1.5pt solid var(--dt-h);margin:6pt 0}
.dt img{max-width:100%}
/* الترويسة */
.dt table.dt-lh{margin:0 0 10pt}
.dt .dt-lh td{padding:0;vertical-align:top;font-size:10.5pt;line-height:1.55;border:none!important;background:none!important}
.dt .dt-lh .o b{color:var(--dt-h);font-size:11.5pt}
.dt .dt-lh .m{text-align:left}
.dt .dt-lh .m b{color:var(--dt-band)}
.dt .dt-lh .lg{text-align:center;vertical-align:middle}
.dt .dt-logo{display:inline-block;width:64pt;height:64pt;object-fit:contain}
.dt .dt-logo-ph{display:inline-block;width:58pt;height:58pt;line-height:58pt;border:1.2pt dashed var(--dt-line);border-radius:50%;color:var(--dt-muted);font-size:8.5pt;text-align:center}
/* العنوان */
.dt table.dt-band{margin:0 0 8pt}
.dt .dt-band td{text-align:center}
.dt .dt-band h1{margin:0;font-size:22pt;line-height:1.3;color:inherit}
.dt .dt-band .s{font-size:12.5pt}
/* خانات البيانات */
.dt .dt-info td{text-align:center;padding:4pt 6pt}
.dt .dt-info small{display:block;font-size:9.5pt;color:var(--dt-muted)}
.dt .dt-info b{color:var(--dt-h);font-size:12pt}
/* جداول البيانات */
.dt table.dt-kv td{border-bottom:.75pt solid var(--dt-line)}
.dt table.dt-kv td.k{font-weight:700;color:var(--dt-band);width:40%}
/* الجداول العامة (ومنها جداول المستندات القديمة) */
.dt table:not([class]) td,.dt table:not([class]) th,.dt table.dt-grid td,.dt table.dt-grid th{border-bottom:.75pt solid var(--dt-line)}
.dt table.noborder td,.dt table.noborder th{border:none!important;background:none!important}
/* التوقيعات */
.dt .dt-sign{margin-top:18pt;page-break-inside:avoid;break-inside:avoid}
.dt .dt-sign td{text-align:center;padding:10pt 8pt 14pt;width:50%;line-height:2;vertical-align:top}
.dt .dt-sign.one{width:50%;margin-right:auto;margin-left:0}
.dt .dt-sign.one td{width:auto}
.dt .dt-sign b{color:var(--dt-h)}
.dt .dt-sign .ln{color:var(--dt-muted);letter-spacing:1pt}

/* ── الأساسي ── */
.dt-asasi .dt-band{background:var(--dt-band)}
.dt-asasi .dt-band td{padding:10pt 12pt 11pt}
.dt-asasi .dt-band h1{color:#fff}
.dt-asasi .dt-band .s{color:var(--dt-sub)}
.dt-asasi .dt-info td{border:.75pt solid var(--dt-h)}
.dt-asasi h2{background:var(--dt-bg);border-bottom:1.5pt solid var(--dt-h);padding:5pt 9pt 4pt}
.dt-asasi table.dt-kv td.k,.dt-asasi table:not(.dt-lh):not(.noborder) tbody th{background:var(--dt-bg);color:var(--dt-band)}
.dt-asasi table:not([class]) thead th,.dt-asasi table.dt-grid thead th{background:var(--dt-bg);color:var(--dt-band);border-bottom:1.5pt solid var(--dt-h)}
.dt-asasi .dt-sign td{border:.75pt solid var(--dt-band)}

/* ── رسمي هادئ ── */
.dt-rasmi table.dt-lh{border-bottom:3pt double var(--dt-h)}
.dt-rasmi .dt-lh td{padding-bottom:6pt}
.dt-rasmi .dt-lh .o,.dt-rasmi .dt-lh .m{text-align:center}
.dt-rasmi .dt-band td{padding:4pt 0 2pt}
.dt-rasmi .dt-band h1{color:var(--dt-h);font-size:20pt}
.dt-rasmi .dt-band .s{color:var(--dt-muted)}
.dt-rasmi .dt-band .t{display:inline-block;border-top:.75pt solid var(--dt-h);border-bottom:.75pt solid var(--dt-h);padding:3pt 22pt}
.dt-rasmi .dt-info td{border-top:.75pt solid var(--dt-line);border-bottom:.75pt solid var(--dt-line)}
.dt-rasmi .dt-info td+td{border-right:.75pt solid var(--dt-line)}
.dt-rasmi .dt-info b{color:var(--dt-text)}
.dt-rasmi h2{border-right:4pt solid var(--dt-h);padding:1pt 9pt 1pt 0;font-size:14pt}
.dt-rasmi h3{color:var(--dt-h)}
.dt-rasmi table.dt-kv td,.dt-rasmi table:not([class]) td,.dt-rasmi table:not([class]) th,.dt-rasmi table.dt-grid td,.dt-rasmi table.dt-grid th{border:.75pt solid var(--dt-line)}
.dt-rasmi table.dt-kv td.k,.dt-rasmi th{color:var(--dt-h)}
.dt-rasmi .dt-sign td{padding-top:4pt}
.dt-rasmi .dt-sign b{color:var(--dt-text)}

/* ── حديث ── */
.dt-hadith table.dt-lh{border-top:5pt solid var(--dt-h)}
.dt-hadith .dt-lh td{padding-top:8pt}
.dt-hadith .dt-band td{text-align:right;padding:6pt 0 2pt;border-bottom:1.5pt solid var(--dt-gold)}
.dt-hadith .dt-band h1{color:var(--dt-band);font-size:24pt}
.dt-hadith .dt-band .s{color:var(--dt-gold);font-weight:700}
.dt-hadith .dt-info{border-collapse:separate;border-spacing:6pt 0}
.dt-hadith .dt-info td{background:var(--dt-bg);border-radius:8pt;text-align:right;padding:5pt 10pt}
.dt-hadith h2{color:var(--dt-band);border-bottom:1.5pt solid var(--dt-line);padding-bottom:3pt}
.dt-hadith h2::before{content:'';display:inline-block;width:8pt;height:8pt;background:var(--dt-gold);border-radius:2pt;margin-left:7pt;vertical-align:2pt}
.dt-hadith table.dt-kv td{border-bottom:none}
.dt-hadith table.dt-kv tr:nth-child(odd) td,.dt-hadith table:not([class]) tbody tr:nth-child(even) td,.dt-hadith table.dt-grid tbody tr:nth-child(even) td{background:var(--dt-bg)}
.dt-hadith table.dt-kv td.k{color:var(--dt-h)}
.dt-hadith table:not([class]) thead th,.dt-hadith table.dt-grid thead th{background:var(--dt-h);color:#fff;border-bottom:none}
.dt-hadith table:not(.dt-lh):not(.noborder) tbody th{color:var(--dt-h)}
.dt-hadith .dt-sign{border-collapse:separate;border-spacing:10pt 0}
.dt-hadith .dt-sign td{background:var(--dt-bg);border-top:3pt solid var(--dt-h);border-radius:0 0 8pt 8pt}

/* ── أبيض وأسود ── */
.dt-mono .dt-band{border:.75pt solid #000;border-collapse:separate;padding:2pt}
.dt-mono .dt-band td{border:1.5pt solid #000;padding:7pt 10pt}
.dt-mono .dt-info td{border:.75pt solid #000}
.dt-mono h2{border-bottom:1.5pt solid #000;padding-bottom:2pt}
.dt-mono h3{text-decoration:underline}
.dt-mono table.dt-kv td,.dt-mono table:not([class]) td,.dt-mono table:not([class]) th,.dt-mono table.dt-grid td,.dt-mono table.dt-grid th{border:.75pt solid #000}
.dt-mono .dt-sign td{border:.75pt solid #000}
.dt-mono .dt-logo{filter:grayscale(1)}
`;
(function dtInjectCss() { const s = document.createElement('style'); s.id = 'dtCss'; s.textContent = DT_CSS; document.head.appendChild(s); })();

// ───── الكتل ─────
const dtSigners = () => {
  const s = db.settings;
  return [[esc(s.signerTitle || 'المساعد الإداري'), esc(s.signerName ?? s.employeeName ?? '')], ['قائدة المدرسة', esc(s.principalName || '')]];
};
function dtEdu() {
  let e = String(db.settings.eduName || '').trim().replace(/^إدارة\s+التعليم\s*/, '');
  if (!e) return 'إدارة التعليم بـ ..........';
  if (!/^(بال|ب\s)/.test(e)) e = 'ب' + e;
  return 'إدارة التعليم ' + esc(e);
}
function letterhead() {
  const s = db.settings, t = todayISO();
  const lg = s.docLogo ? `<img class="dt-logo" src="${s.docLogo}" alt="">` : '';
  return `<table class="dt-lh"><tbody><tr>
    <td class="o" style="width:${lg ? 54 : 62}%"><b>المملكة العربية السعودية</b><br><b>وزارة التعليم</b><br>${dtEdu()}<br>${esc(s.schoolName || 'اسم المدرسة')}</td>
    <td class="lg" style="width:${lg ? 14 : 4}%">${lg}</td>
    <td class="m" style="width:${lg ? 32 : 34}%"><b>التاريخ:</b> ${fmtH(t)}<br><b>الموافق:</b> ${fmtG(t)}<br><b>الرقم:</b> <span class="dt-no">..........</span><br><b>المرفقات:</b> ..........</td>
  </tr></tbody></table>`;
}
const dtTitle = (t, s) => `<table class="dt-band"><tbody><tr><td><span class="t"><h1>${t}</h1>${s ? `<div class="s">${s}</div>` : ''}</span></td></tr></tbody></table>`;
const dtInfo = (cells) => `<table class="dt-info"><tbody><tr>${cells.map(([k, v]) => `<td><small>${k}</small><b>${v}</b></td>`).join('')}</tr></tbody></table>`;
const dtKv = (rows) => `<table class="dt-kv"><tbody>${rows.map(([k, v]) => `<tr><td class="k">${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>`;
const dtSign = (a) => `<table class="dt-sign${a.length === 1 ? ' one' : ''}"><tbody><tr>${a.map((x) => (Array.isArray(x) ? `<td><b>${x[0]}</b><br>${x[1] || ''}<br><span class="ln">..........................</span></td>` : `<td>${x}</td>`)).join('')}</tr></tbody></table>`;

// رقم الصادر: يعمل مع الترويسة الجديدة والقديمة
function dtSetNumber(html, num) {
  const n = esc(num);
  if (/<span class="dt-no">[^<]*<\/span>/.test(html)) return html.replace(/<span class="dt-no">[^<]*<\/span>/, `<span class="dt-no">${n}</span>`);
  return html.replace('الرقم: ..........', `الرقم: ${n}`);
}

// تحويل الشكل القديم إلى كتل القالب (للمستندات الجديدة والتقارير المولّدة فقط؛ لا يُستخدم على المستندات المحفوظة)
function dtNorm(html) {
  const box = document.createElement('div'); box.innerHTML = html;
  const lh = box.querySelector(':scope > table.lh');
  if (lh) { if (lh.nextElementSibling?.tagName === 'HR') lh.nextElementSibling.remove(); lh.outerHTML = letterhead(); }
  const h1 = box.querySelector(':scope > h1');
  if (h1 && box.querySelector(':scope > table.dt-lh') && !box.querySelector(':scope > table.dt-band')) {
    const subs = []; let nx = h1.nextElementSibling;
    while (nx && subs.length < 2 && /^(H2|P)$/.test(nx.tagName) && /center/.test(nx.getAttribute('style') || '') && nx.textContent.length < 160) { const n2 = nx.nextElementSibling; subs.push(nx.innerHTML); nx.remove(); nx = n2; }
    const t = document.createElement('div'); t.innerHTML = dtTitle(h1.innerHTML, subs.join('<br>')); h1.replaceWith(t.firstElementChild);
  }
  box.querySelectorAll(':scope > table.noborder:not(.lh)').forEach((tb) => {
    if (!/\.{6,}/.test(tb.textContent)) return;
    const cells = [...tb.querySelectorAll('td')].filter((td) => td.textContent.trim());
    if (!cells.length || cells.length > 3) return;
    const prev = tb.previousElementSibling; if (prev?.tagName === 'P' && !prev.textContent.trim()) prev.remove();
    const t = document.createElement('div'); t.innerHTML = dtSign(cells.map((c) => c.innerHTML)); tb.replaceWith(t.firstElementChild);
  });
  return box.innerHTML;
}
// مستند جديد: يُكتب بالكتل الجديدة ويُعلَّم أنه منها
function dtNewDoc(d) { d.html = dtNorm(d.html || ''); d.dtv = 1; return d; }

// تقرير من الأقسام: ترويسة + عنوان + المحتوى + التوقيعات (كما كانت الطباعة سابقاً)
function dtCompose(title, body, o = {}) {
  let h = /class="(dt-lh|noborder lh)"/.test(body) ? body : `${letterhead()}${dtTitle(esc(title), o.sub || '')}${body}`;
  h = dtNorm(h);
  if (o.sign !== false && !/class="dt-sign/.test(h)) h += dtSign(o.signers || dtSigners());
  return h;
}

// ───── صفحة مستقلة للطباعة وPDF ─────
const dtFontUrl = (f) => new URL('fonts/' + f, location.href).href;
function dtStandalone(html, o, title) {
  const r = dtResolve(o);
  const css = DT_CSS.replace(/url\(fonts\/([^)]+)\)/g, (m, f) => `url(${dtFontUrl(f)})`);
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title || 'مستند')}</title><style>
@page{size:A4;margin:16mm 20mm 18mm;@bottom-center{content:'صفحة ' counter(page) ' من ' counter(pages);font-family:Tajawal;font-size:9pt;color:#${r.P.muted}}}
html,body{margin:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
${css}</style></head><body><div ${dtAttrs(r)}>${html}</div></body></html>`;
}
const DT_FOOTER = (muted) => `<div style="width:100%;text-align:center;font-size:8.5pt;color:#${muted};direction:rtl;font-family:Tajawal,Tahoma,Arial;padding-bottom:2mm">صفحة <span class="pageNumber"></span> من <span class="totalPages"></span></div>`;
async function dtPrint(html, o, title) {
  const r = dtResolve(o);
  if (window.madrasaNative?.docPdf) {
    // الكمبيوتر: PDF مرقّم الصفحات يُفتح في عارض البرنامج، ومنه الطباعة أو الحفظ
    try {
      toast('جارٍ تجهيز PDF…');
      const bytes = await window.madrasaNative.docPdf(dtStandalone(html, r, title), DT_FOOTER(r.P.muted));
      openBlob(new Blob([bytes], { type: 'application/pdf' }), (title || 'مستند') + '.pdf');
      return;
    } catch (e) { console.warn('docPdf', e); }
  }
  // المتصفح والجوال: الطباعة المباشرة (منها «حفظ PDF») بالقالب نفسه وترقيم الصفحات
  const pr = $('#print'); pr.className = 'dtp'; pr.innerHTML = `<div ${dtAttrs(r)}>${html}</div>`;
  let st = $('#dtPageCss'); if (!st) { st = document.createElement('style'); st.id = 'dtPageCss'; document.head.appendChild(st); }
  st.textContent = `@media print{@page{size:A4;margin:16mm 20mm 18mm;@bottom-center{content:'صفحة ' counter(page) ' من ' counter(pages);font-family:Tajawal;font-size:9pt;color:#${r.P.muted}}}#print.dtp{padding:0!important;font-size:12pt!important}}`;
  const done = () => { pr.className = ''; };
  window.addEventListener('afterprint', done, { once: true });
  try { await document.fonts.ready; } catch {}
  setTimeout(() => window.print(), 60);
}

// ───── المعاينة الموحّدة (كل التقارير والسجلات المطبوعة) ─────
const DTV = { title: '', html: '', tpl: '', pal: '' };
function dtOpen(title, html, o = {}) {
  Object.assign(DTV, { title, html, tpl: o.tpl || '', pal: o.pal || '', kind: o.kind || '' });
  dtModal();
}
function dtPicker(cur, actT, actP) {
  const r = dtResolve(cur);
  return `<div class="dt-pick"><div class="seg">${Object.entries(DT_TEMPLATES).map(([k, t]) => `<button class="${r.tpl === k ? 'on' : ''}" data-act="${actT}" data-id="${k}" title="${esc(t.hint)}">${t.name}</button>`).join('')}</div>
    <div class="dt-sw ${r.tpl === 'mono' ? 'off' : ''}">${Object.entries(DT_PALETTES).map(([k, p]) => `<i class="${r.pal === k ? 'on' : ''}" style="background:#${p.band}" data-act="${actP}" data-id="${k}" title="${p.name}"></i>`).join('')}</div></div>`;
}
function dtModal() {
  const r = dtResolve(DTV);
  $('#modalRoot').innerHTML = `<div class="modal-back" data-act="modalBack"><div class="modal wide dt-modal"><div class="modal-h"><h2>📄 ${esc(DTV.title)}</h2><button class="icon-btn" data-act="modalClose">✕</button></div>
    <div class="modal-b"><div class="dt-bar">${dtPicker(DTV, 'dtvTpl', 'dtvPal')}</div>
      <div class="dt-preview"><div class="dt-sheet"><div ${dtAttrs(r)} id="dtvPage">${DTV.html}</div></div></div></div>
    <div class="modal-f"><button class="btn primary" data-act="dtvPrint">🖨 طباعة / PDF</button><button class="btn" data-act="dtvWord">⬇ Word</button><button class="btn" data-act="dtvSave" title="حفظه في «مستنداتي» لتعديل نصه">💾 حفظ وتعديل</button><button class="btn" data-act="modalClose">إغلاق</button></div></div></div>`;
  modalCtx = { dtv: true };
  dtFit();
}
function dtFit() { document.querySelectorAll('.dt-preview').forEach((p) => { const s = p.querySelector('.dt-sheet'); if (!s) return; const avail = Math.min(920, window.innerWidth) - (window.innerWidth < 700 ? 34 : 70); const z = Math.min(1, avail / 794); s.style.zoom = z > 0.2 ? z : 1; }); }
window.addEventListener('resize', () => dtFit());

// الطباعة القديمة كلها تمر من هنا الآن
function printDoc(title, bodyHtml, o) { dtOpen(title, dtCompose(title, bodyHtml, o), o); }
const dtPrintPage = (el, title) => dtOpen(title || $('#pageTitle')?.textContent || 'مستند', dtNorm(el.innerHTML));

Object.assign(ACTIONS, {
  dtvTpl: (el) => { DTV.tpl = el.dataset.id; if (DTV.tpl !== 'mono' && !DT_PALETTES[DTV.pal]) DTV.pal = ''; dtModal(); },
  dtvPal: (el) => { if (dtResolve(DTV).tpl === 'mono') return; DTV.pal = el.dataset.id; if (!DTV.tpl) DTV.tpl = dtResolve(DTV).tpl; dtModal(); },
  dtvPrint: () => dtPrint(DTV.html, DTV, DTV.title),
  dtvWord: async () => { try { openBlob(await htmlToDocx($('#dtvPage')), (DTV.title || 'مستند') + '.docx', true); toast('حُفظ ملف Word في «التنزيلات»', 'ok'); } catch (e) { toast('تعذّر التصدير: ' + e.message, 'err'); } },
  dtvSave: () => {
    const r = dtResolve(DTV); db.documents = db.documents || [];
    const d = { id: uid(), title: DTV.title, html: DTV.html, updatedAt: todayISO(), dtv: 1, tpl: DTV.tpl ? r.tpl : '', pal: DTV.pal || '' };
    db.documents.push(d); closeModal(); DOCS.id = d.id; DOCS.range = null; go('letters'); toast('حُفظ في «الخطابات والنماذج»، ويمكنك تعديل نصه الآن', 'ok');
  },
});

// ───── معاينات الأقسام على الشاشة (التقرير الشهري والأسبوعي والنشرة…) بالقالب نفسه ─────
function dtDecorate(root = document) {
  root.querySelectorAll('.doc-page:not(#docPage):not(.dt)').forEach((el) => {
    const r = dtResolve({}); el.classList.add('dt', 'dt-' + r.tpl); el.setAttribute('style', (el.getAttribute('style') || '') + ';' + dtVars(r)); el.dataset.tpl = r.tpl; el.dataset.pal = r.pal;
    el.innerHTML = dtNorm(el.innerHTML);
  });
}
new MutationObserver(() => dtDecorate()).observe(document.body, { childList: true, subtree: true });
// أزرار الطباعة في الأقسام التي كانت تطبع صفحتها مباشرة
const _dtWrapPrint = (name, getEl, getTitle) => { if (ACTIONS[name]) ACTIONS[name] = () => { const el = getEl(); if (el) dtOpen(getTitle(), dtNorm(el.innerHTML)); }; };
_dtWrapPrint('repPrint', () => $('#repPage'), () => $('#repPage h1')?.textContent || 'تقرير');
_dtWrapPrint('bulPrint', () => $('#bulPage'), () => 'نشرة اليوم');
if (ACTIONS.mtPrint) ACTIONS.mtPrint = (el) => { const m = mtById(el.dataset.id); if (m) dtOpen(`محضر ${m.kind || 'اجتماع'} — ${m.title || ''}`, dtNorm(mtHtml(m))); };

// ───── محرر المستندات: قالب لكل مستند، وحفظ ظاهر، وتعديل ─────
const dtDocOpts = (d) => ({ tpl: d?.tpl || '', pal: d?.pal || '' });
const _docsMain = docsMain;
docsMain = function () {
  const d = curDoc(); let h = _docsMain();
  if (!d) return h;
  const r = dtResolve(dtDocOpts(d));
  h = h.replace('<div class="doc-page" id="docPage"', `<div ${dtAttrs(r).replace('class="dt ', 'class="doc-page dt ')} id="docPage"`);
  h = h.replace('<input class="input" id="docTitle"', `<button class="btn sm primary" data-act="docSave" id="docSaveBtn" title="حفظ المستند">💾 حفظ</button><span class="muted" id="docSaved" style="font-size:12px">✓ محفوظ</span><span class="d-sep"></span><input class="input" id="docTitle"`);
  h = h.replace('<div class="doc-wrap">', `<div class="card d-bar dt-docbar"><span class="muted" style="font-size:13px">قالب هذا المستند:</span>${dtPicker(dtDocOpts(d), 'docTpl', 'docPal')}${d.tpl ? '<button class="btn sm" data-act="docTpl" data-id="" title="العودة للقالب الافتراضي">↺ الافتراضي</button>' : ''}</div><div class="doc-wrap">`);
  return h;
};
function dtDocSaveNow(msg) {
  const page = $('#docPage'), d = curDoc(); if (!page || !d) return;
  clearTimeout(DOCS.timer); d.html = page.innerHTML; d.updatedAt = todayISO(); commit(false);
  const s = $('#docSaved'); if (s) s.textContent = '✓ محفوظ'; if (msg) toast(msg, 'ok');
}
const _docsMount = TOOL_VIEWS.docs.mount;
TOOL_VIEWS.docs.mount = function () {
  _docsMount.call(this);
  const page = $('#docPage'); if (!page) return;
  page.addEventListener('input', () => { const s = $('#docSaved'); if (s) s.textContent = '… يُحفظ تلقائياً'; clearTimeout(DOCS.mark); DOCS.mark = setTimeout(() => { const t = $('#docSaved'); if (t) t.textContent = '✓ محفوظ'; }, 900); });
};
Object.assign(ACTIONS, {
  docSave: () => dtDocSaveNow('حُفظ المستند ✓'),
  docTpl: (el) => { const d = curDoc(); if (!d) return; dtDocSaveNow(); d.tpl = el.dataset.id; if (!d.tpl) d.pal = ''; commit(); },
  docPal: (el) => { const d = curDoc(); if (!d) return; dtDocSaveNow(); if (dtResolve(dtDocOpts(d)).tpl === 'mono') return; d.pal = el.dataset.id; if (!d.tpl) d.tpl = dtResolve(dtDocOpts(d)).tpl; commit(); },
  docEdit: (el) => {
    const d = (db.documents || []).find((x) => x.id === el.dataset.id); if (!d) return;
    formModal({ title: '✏️ تعديل المستند', values: { title: d.title }, fields: [{ key: 'title', label: 'اسم المستند', type: 'text', full: true, required: true, hint: 'ولتعديل النص: يُفتح المستند في المحرر ويُكتب فيه مباشرة، ويُحفظ تلقائياً' }],
      onSave: (v) => { d.title = v.title.trim() || d.title; d.updatedAt = todayISO(); DOCS.id = d.id; DOCS.range = null; commit(); setTimeout(() => $('#docPage')?.focus(), 80); } });
  },
  docPrint: () => { const page = $('#docPage'), d = curDoc(); if (!page || !d) return; dtDocSaveNow(); dtPrint(page.innerHTML, dtDocOpts(d), d.title); },
  docExport: async () => {
    const page = $('#docPage'); const d = curDoc(); if (!page || !d) return; dtDocSaveNow();
    try { openBlob(await htmlToDocx(page), (d.title || 'مستند') + '.docx', true); toast('حُفظ ملف Word في «التنزيلات»', 'ok'); }
    catch (e) { toast('تعذّر التصدير: ' + e.message, 'err'); }
  },
  docLetterhead: () => { const page = $('#docPage'); page.insertAdjacentHTML('afterbegin', letterhead()); page.dispatchEvent(new Event('input')); },
});
// زر ✏️ بجانب كل مستند في القوائم
{
  const addEdit = (h) => h.replace(/<button class="icon-btn" data-act="docDel" data-id="([^"]+)">🗑️<\/button>/g, '<button class="icon-btn" data-act="docEdit" data-id="$1" title="تعديل">✏️</button><button class="icon-btn" data-act="docDel" data-id="$1" title="حذف">🗑️</button>');
  const _r1 = TOOL_VIEWS.docs.render; TOOL_VIEWS.docs.render = function () { return addEdit(_r1.call(this)); };
  const _r2 = VIEWS.letters.render; VIEWS.letters.render = function () { return addEdit(_r2.call(this)); };
}

// ───── الإعدادات: القالب الافتراضي واللون والشعار وإدارة التعليم ─────
function dtSample() {
  return `${letterhead()}${dtTitle('تقرير إنجاز', 'تقرير أعمال المناوبة والإشراف على سير الاختبارات')}${dtInfo([['اليوم', 'الخميس'], ['التاريخ', fmtH(todayISO())], ['المادة', 'الرياضيات']])}
    <h2>أولًا: الإشراف على سير الاختبارات</h2><p>تم تنفيذ مهام الإشراف خلال فترة الاختبار، ومتابعة انتظام سير العملية الاختبارية، وشملت المهام ما يلي:</p><ul><li>الإشراف على توزيع أوراق الأسئلة.</li><li>متابعة دخول الملاحظات إلى اللجان.</li></ul>
    <h3>1- المرحلة المتوسطة</h3>${dtKv([['الصف الأول المتوسط', 'اكتملت أعمال التصحيح والرصد.'], ['الصف الثالث المتوسط', 'لم تُستكمل أعمال التصحيح.']])}${dtSign(dtSigners())}`;
}
function dtSettingsCard() {
  const s = db.settings, cur = dtDefault();
  return `<div class="card" id="dtSettings"><h3>🎨 قالب المستندات</h3><div class="muted" style="margin-bottom:10px">يُطبَّق على الخطابات والنماذج والتقارير والمحاضر والنشرة وكل ما يُطبع أو يُصدَّر Word. ويمكن تغييره لأي مستند وحده من المحرر أو المعاينة.</div>
    <div class="dt-thumbs">${Object.entries(DT_TEMPLATES).map(([k, t]) => { const r = dtResolve({ tpl: k }); return `<div class="dt-thumb ${cur.tpl === k ? 'on' : ''}" data-act="dtSetTpl" data-id="${k}"><div class="dt-mini"><div ${dtAttrs(r)}>${dtSample()}</div></div><b>${cur.tpl === k ? '✓ ' : ''}${t.name}</b><span>${t.hint}</span></div>`; }).join('')}</div>
    <div class="form" style="margin-top:12px">
      <div class="field full"><label>اللون</label>${dtPicker(cur, 'dtSetTpl', 'dtSetPal').replace(/<div class="seg">.*?<\/div>/, '')}</div>
      <div class="field"><label>إدارة التعليم</label><input class="input" value="${esc(s.eduName || '')}" data-change="setting" data-id="eduName" placeholder="مثال: بالجوف"><span class="hint">تظهر في الترويسة: «إدارة التعليم بالجوف» بدل النقاط</span></div>
      <div class="field"><label>شعار المدرسة في الترويسة</label><div style="display:flex;gap:8px;align-items:center">${s.docLogo ? `<img src="${s.docLogo}" style="width:46px;height:46px;object-fit:contain;border:1px solid var(--line);border-radius:8px">` : '<span class="muted">لا يوجد شعار</span>'}<button class="btn sm" data-act="dtLogo">⬆ اختيار صورة</button>${s.docLogo ? '<button class="btn sm" data-act="dtLogoDel">بلا شعار</button>' : ''}</div></div>
      <div class="field full"><button class="btn sm" data-act="dtPreviewSample" style="align-self:flex-start">👁 معاينة مستند تجريبي</button></div>
    </div></div>`;
}
const _dtSettings = VIEWS.settings.render;
VIEWS.settings.render = function () { const h = _dtSettings.call(this); const i = h.indexOf('<div class="card">'); return i >= 0 ? h.slice(0, i) + dtSettingsCard() + h.slice(i) : h + dtSettingsCard(); };
Object.assign(ACTIONS, {
  dtSetTpl: (el) => { db.settings.docTpl = el.dataset.id; if (el.dataset.id !== 'mono' && db.settings.docPal && DT_TEMPLATES[el.dataset.id].pal && !DT_PALETTES[db.settings.docPal]) db.settings.docPal = ''; commit(); toast(`القالب الافتراضي: ${DT_TEMPLATES[el.dataset.id].name}`, 'ok'); },
  dtSetPal: (el) => { if (dtDefault().tpl === 'mono') return toast('قالب «أبيض وأسود» بلا ألوان'); db.settings.docPal = el.dataset.id; commit(); },
  dtLogo: async () => {
    const [f] = await pickFiles('image/*'); if (!f) return;
    const url = await new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(rd.result); rd.onerror = rej; rd.readAsDataURL(f); });
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 320 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    db.settings.docLogo = c.toDataURL('image/png'); commit(); toast('أُضيف الشعار إلى الترويسة', 'ok');
  },
  dtLogoDel: () => { db.settings.docLogo = ''; commit(); },
  dtPreviewSample: () => dtOpen('مستند تجريبي', dtSample()),
});

// ═════════════ ⬇ Word بالقالب نفسه ═════════════
// يقرأ القالب واللون من عنصر المستند (data-tpl / data-pal)، ويضمّن خط Tajawal في الملف، ويضيف «صفحة X من Y» أسفل كل صفحة.
const DTW_PAGE_W = 11906 - 1134 * 2; // عرض النص بالـ twip (A4 بهوامش 2 سم)
function dtCssColor(v) {
  if (!v) return null; v = String(v).trim();
  let m = /^#([0-9a-f]{6})$/i.exec(v); if (m) return m[1].toUpperCase();
  m = /^#([0-9a-f]{3})$/i.exec(v); if (m) return m[1].split('').map((c) => c + c).join('').toUpperCase();
  m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(v); if (m && (m[4] == null || +m[4] > 0.05)) return [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('').toUpperCase();
  return null;
}
async function htmlToDocx(root) {
  const X = await loadDocx();
  const host = root.closest?.('.dt') || root;
  const r = dtResolve({ tpl: host.dataset?.tpl || '', pal: host.dataset?.pal || '' }), P = r.P, T = r.tpl;
  const B = (size, color, style) => ({ style: style || X.BorderStyle.SINGLE, size, color, space: 1 });
  const NONE = { style: X.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const NB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
  const SH = (fill) => ({ type: X.ShadingType.CLEAR, color: 'auto', fill });
  const AL = (node, def) => {
    const a = (node?.style?.textAlign || node?.getAttribute?.('align') || '').toLowerCase();
    return a === 'center' ? X.AlignmentType.CENTER : a === 'left' ? X.AlignmentType.END : a === 'justify' ? X.AlignmentType.BOTH : a === 'right' ? X.AlignmentType.START : def ?? X.AlignmentType.START;
  };
  // النصوص: عريض ومائل وتسطير ولون وحجم من العناصر نفسها أو من سياق الكتلة
  const runs = (node, f = {}) => {
    const out = [];
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { const t = n.textContent.replace(/\u00a0/g, ' ').replace(/\s+/g, ' '); if (t && t !== ' ' || (t === ' ' && out.length)) out.push(new X.TextRun({ text: t, bold: f.b, italics: f.i, underline: f.u ? {} : undefined, color: f.c, size: f.size, rightToLeft: true })); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (tag === 'BR') { out.push(new X.TextRun({ text: '', break: 1 })); return; }
      if (tag === 'IMG') return;
      const nf = { ...f }, st = n.style || {};
      if (tag === 'B' || tag === 'STRONG' || tag === 'TH' || /bold|[6-9]00/.test(st.fontWeight || '')) nf.b = true;
      if (tag === 'I' || tag === 'EM' || st.fontStyle === 'italic') nf.i = true;
      if (tag === 'U' || /underline/.test(st.textDecoration || '')) nf.u = true;
      const c = dtCssColor(st.color) || dtCssColor(n.getAttribute('color')); if (c) nf.c = c;
      if (n.classList?.contains('ln')) nf.c = P.muted;
      if (tag === 'SMALL') nf.size = 19;
      out.push(...runs(n, nf));
    });
    return out;
  };
  const SPC = { after: 80, line: 300 };
  const para = (n, o = {}) => new X.Paragraph({ bidirectional: true, alignment: o.al ?? AL(n), children: o.pre ? [...o.pre, ...runs(n, o.f || {})] : runs(n, o.f || {}), spacing: o.sp || SPC, border: o.border, shading: o.shading, indent: o.indent, keepNext: o.keepNext, bullet: o.bullet });
  const imgPara = (n, w0) => {
    const m = /^data:image\/(png|jpe?g|gif);base64,(.+)$/.exec(n.getAttribute('src') || ''); if (!m) return null;
    const bin = atob(m[2]), data = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
    let w = w0 || +n.getAttribute('width') || n.naturalWidth || 600, h = w0 ? Math.round(w0 * ((n.naturalHeight || 1) / (n.naturalWidth || 1))) : +n.getAttribute('height') || n.naturalHeight || 400;
    if (w > 620) { h = Math.round((h * 620) / w); w = 620; }
    return new X.Paragraph({ alignment: X.AlignmentType.CENTER, children: [new X.ImageRun({ data, type: /jpe?g/.test(m[1]) ? 'jpg' : m[1], transformation: { width: w, height: h || w } })] });
  };
  // عرض الأعمدة من style="width" في الصف الأول
  const widths = (tb, n) => {
    const first = tb.querySelector('tr'); const cells = first ? [...first.children] : [];
    let ws = cells.map((c) => { const w = c.style?.width || c.getAttribute('width') || ''; const m = /([\d.]+)\s*(%|px)?/.exec(w); if (!m) return null; return m[2] === 'px' ? (+m[1] / 642) * 100 : +m[1]; });
    if (cells.reduce((a, c) => a + (c.colSpan || 1), 0) !== n) ws = [];
    const known = ws.filter((x) => x != null).reduce((a, b) => a + b, 0), unk = ws.filter((x) => x == null).length;
    const out = Array.from({ length: n }, (_, i) => (ws[i] != null ? ws[i] : unk ? Math.max(5, (100 - known) / unk) : 100 / n));
    const sum = out.reduce((a, b) => a + b, 0) || 100;
    return out.map((x) => Math.round((x / sum) * DTW_PAGE_W));
  };
  const cellKids = (td, ctx) => { const k = blocks(td, ctx); return k.length ? k : [new X.Paragraph({ children: [] })]; };
  const table = (rows, ws, o = {}) => new X.Table({ rows, width: { size: o.w || DTW_PAGE_W, type: X.WidthType.DXA }, columnWidths: ws, layout: X.TableLayoutType.FIXED, visuallyRightToLeft: true, borders: o.borders || { ...NB, insideHorizontal: NONE, insideVertical: NONE }, alignment: o.align, margins: o.margins || { top: 60, bottom: 60, left: 110, right: 110 } });
  const gap = () => new X.Paragraph({ spacing: { after: 0, line: 160, lineRule: X.LineRuleType.EXACT }, children: [] });

  // ── الكتل الخاصة بالقالب ──
  const kLh = (tb) => {
    const tds = [...tb.querySelectorAll('tr:first-child > td')];
    const ws = widths(tb, tds.length || 3);
    const cells = tds.map((td) => {
      const isO = td.classList.contains('o'), isM = td.classList.contains('m'), isLg = td.classList.contains('lg');
      let kids;
      if (isLg) {
        let im = td.querySelector('img');
        if (im && T === 'mono' && im.naturalWidth) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.filter = 'grayscale(1)'; g.drawImage(im, 0, 0); const g2 = document.createElement('img'); g2.setAttribute('src', c.toDataURL('image/png')); Object.defineProperty(g2, 'naturalWidth', { value: c.width }); Object.defineProperty(g2, 'naturalHeight', { value: c.height }); im = g2; }
        kids = [im ? imgPara(im, 86) : new X.Paragraph({ children: [] })].filter(Boolean);
      }
      else kids = cellKids(td, { al: T === 'rasmi' ? X.AlignmentType.CENTER : isM ? X.AlignmentType.END : X.AlignmentType.START, f: { size: 21 }, bc: isO ? P.h : isM ? P.band : null, bsize: isO ? 23 : null, sp: { after: 0, line: 264 } });
      return new X.TableCell({ children: kids, borders: NB, width: { size: ws[tds.indexOf(td)], type: X.WidthType.DXA }, verticalAlign: isLg ? X.VerticalAlign.CENTER : X.VerticalAlign.TOP });
    });
    const out = [table([new X.TableRow({ children: cells })], ws, { borders: { ...NB, insideHorizontal: NONE, insideVertical: NONE, ...(T === 'rasmi' ? { bottom: B(6, P.h, X.BorderStyle.DOUBLE) } : {}), ...(T === 'hadith' ? { top: B(40, P.h) } : {}) }, margins: { top: T === 'hadith' ? 140 : 0, bottom: T === 'rasmi' ? 110 : 0, left: 0, right: 0 } })];
    out.push(new X.Paragraph({ spacing: { after: 120 }, children: [] }));
    return out;
  };
  const kBand = (tb) => {
    const h1 = tb.querySelector('h1'), s = tb.querySelector('.s');
    const al = T === 'hadith' ? X.AlignmentType.START : X.AlignmentType.CENTER;
    const tc = T === 'asasi' ? 'FFFFFF' : T === 'hadith' ? P.band : P.h, sc = T === 'asasi' ? P.sub : T === 'hadith' ? P.gold : P.muted;
    const kids = [];
    if (h1) kids.push(new X.Paragraph({ bidirectional: true, alignment: al, spacing: { after: s ? 20 : 0, line: 300 }, children: runs(h1, { b: true, c: tc, size: T === 'hadith' ? 48 : T === 'rasmi' ? 40 : 44 }), indent: T === 'rasmi' ? { left: 1800, right: 1800 } : undefined, border: T === 'rasmi' ? { top: B(6, P.h) } : undefined }));
    if (s) kids.push(new X.Paragraph({ bidirectional: true, alignment: al, spacing: { after: 0 }, children: runs(s, { c: sc, size: 25, b: T === 'hadith' }), indent: T === 'rasmi' ? { left: 1800, right: 1800 } : undefined, border: T === 'rasmi' ? { bottom: B(6, P.h) } : undefined }));
    if (T === 'rasmi' && !s && kids[0]) kids[0] = new X.Paragraph({ bidirectional: true, alignment: al, spacing: { after: 0 }, children: runs(h1, { b: true, c: tc, size: 40 }), indent: { left: 1800, right: 1800 }, border: { top: B(6, P.h), bottom: B(6, P.h) } });
    const cb = T === 'mono' ? { top: B(4, '000000', X.BorderStyle.DOUBLE), bottom: B(4, '000000', X.BorderStyle.DOUBLE), left: B(4, '000000', X.BorderStyle.DOUBLE), right: B(4, '000000', X.BorderStyle.DOUBLE) } : T === 'hadith' ? { ...NB, bottom: B(12, P.gold) } : NB;
    const cell = new X.TableCell({ children: kids.length ? kids : [new X.Paragraph({ children: [] })], borders: cb, shading: T === 'asasi' ? SH(P.band) : undefined, margins: { top: T === 'asasi' ? 170 : 80, bottom: T === 'asasi' ? 190 : 80, left: 200, right: T === 'hadith' ? 0 : 200 } });
    return [table([new X.TableRow({ children: [cell] })], [DTW_PAGE_W]), gap()];
  };
  const kInfo = (tb) => {
    const tds = [...tb.querySelectorAll('tr:first-child > td')], ws = widths(tb, tds.length);
    const bd = T === 'asasi' ? { top: B(6, P.h), bottom: B(6, P.h), left: B(6, P.h), right: B(6, P.h) } : T === 'rasmi' ? { top: B(6, P.line), bottom: B(6, P.line), left: B(6, P.line), right: B(6, P.line) } : T === 'hadith' ? { top: B(24, 'FFFFFF'), bottom: B(24, 'FFFFFF'), left: B(48, 'FFFFFF'), right: B(48, 'FFFFFF') } : { top: B(6, '000000'), bottom: B(6, '000000'), left: B(6, '000000'), right: B(6, '000000') };
    const al = T === 'hadith' ? X.AlignmentType.START : X.AlignmentType.CENTER;
    const cells = tds.map((td, i) => {
      const sm = td.querySelector('small'), b = td.querySelector('b');
      const kids = [new X.Paragraph({ bidirectional: true, alignment: al, spacing: { after: 0 }, children: sm ? runs(sm, { c: P.muted, size: 19 }) : [] }), new X.Paragraph({ bidirectional: true, alignment: al, spacing: { after: 0 }, children: b ? runs(b, { b: true, c: T === 'rasmi' ? P.text : P.h, size: 24 }) : runs(td) })];
      const brd = T === 'rasmi' ? { ...bd, ...(i === 0 ? { right: NONE } : {}), ...(i === tds.length - 1 ? { left: NONE } : {}) } : bd;
      return new X.TableCell({ children: kids, borders: brd, shading: T === 'hadith' ? SH(P.bg) : undefined, width: { size: ws[i], type: X.WidthType.DXA } });
    });
    return [table([new X.TableRow({ children: cells })], ws, { margins: { top: 70, bottom: 70, left: 120, right: 120 } }), gap()];
  };
  const kSign = (tb) => {
    const tds = [...tb.querySelectorAll('tr:first-child > td')];
    const one = tds.length === 1, W = one ? Math.round(DTW_PAGE_W / 2) : DTW_PAGE_W;
    const ws = tds.map(() => Math.round(W / tds.length));
    const bd = T === 'asasi' ? { top: B(6, P.band), bottom: B(6, P.band), left: B(6, P.band), right: B(6, P.band) } : T === 'mono' ? { top: B(6, '000000'), bottom: B(6, '000000'), left: B(6, '000000'), right: B(6, '000000') } : T === 'hadith' ? { top: B(24, P.h), bottom: NONE, left: B(60, 'FFFFFF'), right: B(60, 'FFFFFF') } : NB;
    const cells = tds.map((td, i) => new X.TableCell({ children: cellKids(td, { al: X.AlignmentType.CENTER, bc: T === 'rasmi' ? P.text : P.h, sp: { after: 0, line: 360 } }), borders: bd, shading: T === 'hadith' ? SH(P.bg) : undefined, width: { size: ws[i], type: X.WidthType.DXA }, verticalAlign: X.VerticalAlign.TOP }));
    return [new X.Paragraph({ spacing: { after: 200 }, children: [] }), table([new X.TableRow({ children: cells, cantSplit: true })], ws, { w: W, align: one ? X.AlignmentType.LEFT : undefined, margins: { top: 160, bottom: 220, left: 120, right: 120 } })];
  };
  // الجداول العامة وجداول البيانات (ومنها جداول المستندات القديمة)
  const kTable = (tb) => {
    const isKv = tb.classList.contains('dt-kv'), nob = tb.classList.contains('noborder');
    const trs = [...tb.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tr, :scope > tfoot > tr')];
    if (!trs.length) return [];
    const n = Math.max(...trs.map((tr) => [...tr.children].reduce((a, c) => a + (c.colSpan || 1), 0)));
    const ws = isKv && n === 2 ? [Math.round(DTW_PAGE_W * 0.4), DTW_PAGE_W - Math.round(DTW_PAGE_W * 0.4)] : widths(tb, n);
    const L = T === 'mono' ? '000000' : P.line;
    let bi = 0;
    const rows = trs.map((tr) => {
      const head = tr.parentElement?.tagName === 'THEAD' || [...tr.children].every((c) => c.tagName === 'TH');
      if (!head) bi++;
      const zebra = T === 'hadith' && !head && (isKv ? bi % 2 === 1 : bi % 2 === 0);
      let ci = 0;
      const cells = [...tr.children].map((td) => {
        const span = td.colSpan || 1, w = ws.slice(ci, ci + span).reduce((a, b) => a + b, 0); ci += span;
        const isKey = (isKv && td.classList.contains('k')) || (!head && td.tagName === 'TH');
        let fill = dtCssColor(td.style?.backgroundColor), f = {}, b;
        if (head) { f = { b: true, c: T === 'hadith' ? 'FFFFFF' : T === 'mono' ? '000000' : T === 'rasmi' ? P.h : P.band }; if (!fill && T === 'asasi') fill = P.bg; if (!fill && T === 'hadith') fill = P.h; }
        else if (isKey) { f = { b: true, c: T === 'mono' ? '000000' : T === 'asasi' ? P.band : P.h }; if (!fill && T === 'asasi') fill = P.bg; }
        if (!fill && zebra) fill = P.bg;
        if (nob) b = NB;
        else if (T === 'rasmi' || T === 'mono') b = { top: B(6, L), bottom: B(6, L), left: B(6, L), right: B(6, L) };
        else if (T === 'hadith') b = { ...NB, ...(isKv ? {} : { bottom: head ? NONE : NONE }) };
        else b = { ...NB, bottom: head ? B(12, P.h) : B(6, L) };
        return new X.TableCell({ children: cellKids(td, { f, al: AL(td, X.AlignmentType.START), sp: { after: 0, line: 264 } }), borders: b, shading: fill ? SH(fill) : undefined, columnSpan: span > 1 ? span : undefined, rowSpan: td.rowSpan > 1 ? td.rowSpan : undefined, width: { size: w, type: X.WidthType.DXA }, verticalAlign: X.VerticalAlign.CENTER });
      });
      return new X.TableRow({ children: cells, tableHeader: head, cantSplit: true });
    });
    return [table(rows, ws), gap()];
  };
  const H2 = (n) => {
    const base = { b: true, size: T === 'rasmi' ? 28 : 30, c: T === 'mono' ? '000000' : T === 'hadith' ? P.band : P.h };
    const o = { f: base, sp: { before: 220, after: 100, line: 276 }, keepNext: true, al: AL(n) };
    if (T === 'asasi') Object.assign(o, { shading: SH(P.bg), border: { bottom: B(12, P.h, X.BorderStyle.SINGLE), top: B(1, P.bg), left: B(1, P.bg), right: B(1, P.bg) } });
    if (T === 'rasmi') Object.assign(o, { border: { right: B(32, P.h) }, indent: { right: 80 } });
    if (T === 'hadith') Object.assign(o, { border: { bottom: B(12, P.line) }, pre: [new X.TextRun({ text: '■ ', color: P.gold, size: 22, rightToLeft: true })] });
    if (T === 'mono') Object.assign(o, { border: { bottom: B(12, '000000') } });
    return para(n, o);
  };
  const H3 = (n) => para(n, { f: { b: true, size: 25, c: T === 'mono' ? '000000' : T === 'rasmi' ? P.h : P.gold, u: T === 'mono' }, sp: { before: 160, after: 60, line: 276 }, keepNext: true });

  const blocks = (container, ctx = {}) => {
    const out = []; let inline = null;
    const ctxF = (extra) => ({ ...(ctx.f || {}), ...extra });
    const flush = () => { if (inline) { out.push(new X.Paragraph({ bidirectional: true, alignment: ctx.al ?? (container.nodeType === 1 ? AL(container) : undefined), spacing: ctx.sp || SPC, children: inline })); inline = null; } };
    container.childNodes.forEach((n) => {
      if (n.nodeType === 3) { const t = n.textContent.replace(/\u00a0/g, ' '); if (t.trim()) (inline = inline || []).push(new X.TextRun({ text: t.replace(/\s+/g, ' '), rightToLeft: true, bold: ctx.f?.b, color: ctx.f?.c, size: ctx.f?.size })); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (/^(B|STRONG|I|EM|U|SPAN|FONT|A|SMALL|SUB|SUP)$/.test(tag)) {
        const isB = /^(B|STRONG)$/.test(tag);
        (inline = inline || []).push(...runs(n, ctxF({ b: isB || ctx.f?.b, i: /^(I|EM)$/.test(tag) || undefined, u: tag === 'U' || undefined, ...(isB && ctx.bc ? { c: ctx.bc } : {}), ...(isB && ctx.bsize ? { size: ctx.bsize } : {}) })));
        return;
      }
      if (tag === 'BR') { if (inline) flush(); return; }
      flush();
      if (tag === 'IMG') { const im = imgPara(n); if (im) out.push(im); return; }
      if (tag === 'TABLE') {
        if (n.classList.contains('dt-lh')) out.push(...kLh(n));
        else if (n.classList.contains('lh')) out.push(...kTable(n));
        else if (n.classList.contains('dt-band')) out.push(...kBand(n));
        else if (n.classList.contains('dt-info')) out.push(...kInfo(n));
        else if (n.classList.contains('dt-sign')) out.push(...kSign(n));
        else out.push(...kTable(n));
        return;
      }
      if (tag === 'H1') out.push(para(n, { f: { b: true, size: 40, c: T === 'mono' ? '000000' : P.h }, sp: { before: 120, after: 120 }, al: AL(n, X.AlignmentType.CENTER) }));
      else if (tag === 'H2') out.push(H2(n));
      else if (tag === 'H3' || tag === 'H4') out.push(H3(n));
      else if (tag === 'UL') n.querySelectorAll(':scope > li').forEach((li) => out.push(new X.Paragraph({ bidirectional: true, numbering: { reference: 'dtb', level: 0 }, spacing: { after: 30, line: 300 }, children: runs(li, ctx.f || {}) })));
      else if (tag === 'OL') n.querySelectorAll(':scope > li').forEach((li, i) => out.push(para(li, { pre: [new X.TextRun({ text: `${i + 1}. `, rightToLeft: true, bold: true, color: T === 'mono' ? '000000' : P.h })], f: ctx.f, sp: { after: 30, line: 300 }, indent: { right: 280, hanging: 0 } })));
      else if (tag === 'HR') out.push(new X.Paragraph({ border: { bottom: B(12, T === 'mono' ? '000000' : P.h) }, spacing: { after: 120 }, children: [] }));
      else if (/^(DIV|P|SECTION|ARTICLE|BLOCKQUOTE|LI|HEADER|FOOTER)$/.test(tag)) {
        if (n.querySelector('table, ul, ol, h1, h2, h3, p, div, img')) out.push(...blocks(n, ctx));
        else out.push(para(n, { f: ctx.f, al: AL(n, ctx.al), sp: ctx.sp }));
      } else out.push(para(n, { f: ctx.f, sp: ctx.sp }));
    });
    flush();
    return out;
  };
  const footer = new X.Footer({ children: [new X.Paragraph({ alignment: X.AlignmentType.CENTER, bidirectional: true, children: [
    new X.TextRun({ text: 'صفحة ', size: 18, color: P.muted, rightToLeft: true }), new X.TextRun({ children: [X.PageNumber.CURRENT], size: 18, color: P.muted }),
    new X.TextRun({ text: ' من ', size: 18, color: P.muted, rightToLeft: true }), new X.TextRun({ children: [X.PageNumber.TOTAL_PAGES], size: 18, color: P.muted }),
  ] })] });
  const F = { ascii: 'Tajawal', hAnsi: 'Tajawal', cs: 'Tajawal', eastAsia: 'Tajawal' };
  const doc = new X.Document({
    creator: 'المساعد الإداري',
    numbering: { config: [{ reference: 'dtb', levels: [{ level: 0, format: X.LevelFormat.BULLET, text: '•', alignment: X.AlignmentType.START, style: { run: { color: T === 'mono' ? '000000' : P.h, font: { ascii: 'Arial', hAnsi: 'Arial', cs: 'Arial' }, size: 24 }, paragraph: { indent: { start: 520, hanging: 280 } } } }] }] },
    styles: { default: { document: { run: { font: F, size: 24, sizeComplexScript: 24, color: P.text, rightToLeft: true }, paragraph: { bidirectional: true, spacing: SPC } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 907, bottom: 1020, left: 1134, right: 1134, header: 720, footer: 510 } } }, footers: { default: footer }, children: blocks(root) }],
  });
  const blob = await X.Packer.toBlob(doc);
  try { return await dtEmbedFont(blob); } catch (e) { console.warn('font embed', e); return blob; }
}
// تضمين Tajawal (العادي والعريض) داخل ملف Word ليظهر بالخط نفسه على أي جهاز
async function dtEmbedFont(blob) {
  await loadScript('fonts/tajawal-data.js');
  if (typeof JSZip === 'undefined') await loadScript('lib/jszip.js');
  const z = await JSZip.loadAsync(blob);
  const guid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(); return `{${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}}`; };
  const obf = (b64, key) => { const bin = atob(b64), d = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) d[i] = bin.charCodeAt(i); const k = key.replace(/[{}-]/g, ''), kb = []; for (let i = 0; i < 16; i++) kb.push(parseInt(k.substr(i * 2, 2), 16)); kb.reverse(); for (let i = 0; i < 32; i++) d[i] ^= kb[i % 16]; return d; };
  const kr = guid(), kb2 = guid();
  z.file('word/fonts/tajawal-r.odttf', obf(TAJAWAL_FONT.r, kr)); z.file('word/fonts/tajawal-b.odttf', obf(TAJAWAL_FONT.b, kb2));
  let ft = await z.file('word/fontTable.xml')?.async('string');
  const fontEl = `<w:font w:name="Tajawal"><w:panose1 w:val="00000500000000000000"/><w:charset w:val="00"/><w:family w:val="auto"/><w:pitch w:val="variable"/><w:embedRegular r:id="rIdTjR" w:fontKey="${kr}"/><w:embedBold r:id="rIdTjB" w:fontKey="${kb2}"/></w:font>`;
  if (!ft) ft = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"></w:fonts>`;
  if (!/xmlns:r=/.test(ft)) ft = ft.replace('<w:fonts ', '<w:fonts xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
  ft = ft.replace(/<w:font w:name="Tajawal">[\s\S]*?<\/w:font>/, '').replace(/<w:fonts([^>]*?)\s*\/>/, '<w:fonts$1></w:fonts>').replace('</w:fonts>', fontEl + '</w:fonts>');
  z.file('word/fontTable.xml', ft);
  z.file('word/_rels/fontTable.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdTjR" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/tajawal-r.odttf"/><Relationship Id="rIdTjB" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/tajawal-b.odttf"/></Relationships>`);
  let ct = await z.file('[Content_Types].xml').async('string');
  if (!/Extension="odttf"/.test(ct)) ct = ct.replace('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>');
  if (!/fontTable\.xml/.test(ct)) ct = ct.replace('</Types>', '<Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/></Types>');
  z.file('[Content_Types].xml', ct);
  let dr = await z.file('word/_rels/document.xml.rels').async('string');
  if (!/fontTable\.xml/.test(dr)) { dr = dr.replace('</Relationships>', '<Relationship Id="rIdFontTbl" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/></Relationships>'); z.file('word/_rels/document.xml.rels', dr); }
  // تباعد الأسطر: «تلقائي» صراحة (بعض البرامج تعامل غيابه كتباعد ثابت فتتزاحم الأسطر)
  for (const f of ['word/document.xml', 'word/styles.xml', 'word/footer1.xml']) { const x = await z.file(f)?.async('string'); if (x) z.file(f, x.replace(/<w:spacing((?:(?!\/>)[^>])*?w:line="\d+")((?:(?!\/>)[^>])*?)\/>/g, (m, a, b) => (/lineRule/.test(m) ? m : `<w:spacing${a}${b} w:lineRule="auto"/>`))); }
  let se = await z.file('word/settings.xml')?.async('string');
  if (se && !/embedTrueTypeFonts/.test(se)) { se = se.replace(/(<w:settings[^>]*>)/, '$1<w:embedTrueTypeFonts/>'); z.file('word/settings.xml', se); }
  return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
