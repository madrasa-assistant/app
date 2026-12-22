// ═════════════ ➕ أعمدة إضافية في جدول المعلمات (1.14.0) ═════════════
// تضيف الأستاذة ما تشاء من أعمدة (رقم الهوية، المؤهل، تاريخ المباشرة…) بزر «＋ عمود» في رأس الجدول،
// وتعدّل اسم العمود أو نوعه أو تحذفه. القيم تُحفظ في سجل المعلمة نفسها (x_<المعرّف>) فتنتقل مع المزامنة والدمج،
// وتظهر في نموذج التعديل، وتصدير Excel واستيراده، وتحويل إجابات استبيان المعلمات.

const TC_TYPES = [['text', 'نص'], ['number', 'رقم'], ['date', 'تاريخ'], ['tel', 'رقم جوال'], ['email', 'بريد إلكتروني'], ['select', 'اختيار من قائمة']];
const tCols = () => (Array.isArray(db.teacherCols) ? db.teacherCols : []);
const tcKey = (c) => 'x_' + c.id;
const tcVal = (t, c) => { const v = t[tcKey(c)]; return v == null ? '' : String(v); };
const tcShow = (t, c) => { const v = tcVal(t, c); return c.type === 'date' && v ? fmtG(v) : v; };

// الجدول: الأعمدة الإضافية بعد «الجوال»، وزر «＋ عمود» في رأس عمود الأزرار
const _tcRender = VIEWS.teachers.render;
VIEWS.teachers.render = function () {
  let h = _tcRender.call(this); const C = tCols();
  if (!db.teachers.length) return h;
  const list = sortedTeachers();
  h = h.replace('<th>أيام الغياب هذا العام</th><th></th>', `${C.map((c) => `<th><span class="tc-h" data-act="tcolEdit" data-id="${c.id}" title="تعديل العمود أو حذفه">${esc(c.label)} ✎</span></th>`).join('')}<th>أيام الغياب هذا العام</th><th><button class="btn sm" data-act="tcolAdd" title="إضافة عمود جديد">＋ عمود</button></th>`);
  if (C.length) {
    let i = 0;
    h = h.replace(/(<td>[^<]*<\/td>)(<td>\d+<\/td>\s*<td class="actions">)/g, (m, phone, rest) => { const t = list[i++]; return t ? phone + C.map((c) => `<td>${esc(tcShow(t, c))}</td>`).join('') + rest : m; });
  }
  return h;
};

// نموذج إضافة/تعديل المعلمة: الحقول الإضافية بعد الأساسية
const _tcOpen = openTeacher;
openTeacher = function (t) {
  const _fm = formModal;
  formModal = (o) => {
    formModal = _fm;
    const C = tCols();
    if (C.length) {
      o.fields = [...o.fields, ...C.map((c) => ({ key: tcKey(c), label: c.label, type: c.type === 'select' ? 'select' : c.type, options: c.type === 'select' ? ['', ...(c.options || [])] : undefined }))];
      const save = o.onSave;
      o.onSave = (v) => { C.forEach((c) => { if (v[tcKey(c)] == null) v[tcKey(c)] = ''; }); save(v); };
    }
    return _fm(o);
  };
  try { return _tcOpen(t); } finally { formModal = _fm; }
};

function tcForm(c) {
  formModal({ title: c ? `✏️ العمود «${c.label}»` : '➕ عمود جديد في جدول المعلمات', values: c ? { ...c, options: (c.options || []).join('\n') } : { type: 'text' }, fields: [
    { key: 'label', label: 'اسم العمود', type: 'text', full: true, required: true, hint: 'مثال: رقم الهوية، المؤهل، تاريخ المباشرة، الحلقة' },
    { key: 'type', label: 'نوع البيانات', type: 'select', options: TC_TYPES },
    { key: 'options', label: 'الخيارات (لنوع «اختيار من قائمة») — خيار في كل سطر', type: 'textarea', full: true, rows: 3 },
  ], onSave: (v) => {
    const label = String(v.label).trim(); if (!label) return;
    if (tCols().some((x) => x !== c && normName(x.label) === normName(label))) return toast('يوجد عمود بهذا الاسم', 'err');
    const options = String(v.options || '').split(/\n/).map((x) => x.trim()).filter(Boolean);
    if (c) Object.assign(c, { label, type: v.type, options });
    else { if (!Array.isArray(db.teacherCols)) db.teacherCols = []; db.teacherCols.push({ id: uid(), label, type: v.type, options }); }
    commit(); toast(c ? 'حُفظ العمود' : `أُضيف العمود «${label}» — عبّئيه من ✏️ بجانب كل معلمة`, 'ok');
  } });
  if (c) $('#modalRoot .modal-f')?.insertAdjacentHTML('beforeend', `<button class="btn danger" data-act="tcolDel" data-id="${c.id}">🗑️ حذف العمود</button>`);
}
Object.assign(ACTIONS, {
  tcolAdd: () => tcForm(null),
  tcolEdit: (el) => { const c = tCols().find((x) => x.id === el.dataset.id); if (c) tcForm(c); },
  tcolDel: (el) => {
    const c = tCols().find((x) => x.id === el.dataset.id); if (!c) return;
    const n = db.teachers.filter((t) => tcVal(t, c)).length;
    confirmBox(`حذف العمود «${c.label}»${n ? ` وبياناته عند ${n} معلمة` : ''}؟`, () => { db.teacherCols = tCols().filter((x) => x !== c); db.teachers.forEach((t) => delete t[tcKey(c)]); closeModal(); commit(); toast('حُذف العمود', 'ok'); });
  },
});

// تصدير Excel: الأعمدة الإضافية بعد الأساسية
const _tcOut = ACTIONS.tchXlsxOut;
ACTIONS.tchXlsxOut = async () => {
  const C = tCols(); if (!C.length) return _tcOut();
  const rows = [['اسم المعلمة', 'الجوال', 'البريد الإلكتروني', 'التخصص', ...C.map((c) => c.label)], ...sortedTeachers().map((t) => [t.name, t.phone || '', t.email || '', t.subject || '', ...C.map((c) => { const v = tcVal(t, c); return c.type === 'number' && v !== '' && Number.isFinite(+v) ? +v : v; })])];
  openBlob(await buildXlsx(rows, [32, 16, 32, 18, ...C.map(() => 18)]), 'المعلمات.xlsx', true); toast('حُفظ ملف Excel في «التنزيلات»', 'ok');
};
// استيراد Excel: بعد الاستيراد الأساسي تُقرأ الأعمدة التي تطابق أسماء الأعمدة الإضافية
const _tcIn = ACTIONS.tchXlsxIn, _tcPick = pickFiles;
ACTIONS.tchXlsxIn = async () => {
  let file = null;
  pickFiles = async (...a) => { pickFiles = _tcPick; const r = await _tcPick(...a); file = r[0] || null; return r; };
  try { await _tcIn(); } finally { pickFiles = _tcPick; }
  const C = tCols(); if (!file || !C.length) return;
  let rows; try { rows = await readSheetRows(file); } catch { return; }
  const head = rows[0] || [], n = headerIndex(head, 'اسم المعلمة', 'الاسم', 'المعلمة'); if (n < 0) return;
  const ix = C.map((c) => [c, head.findIndex((h) => normName(h) === normName(c.label))]).filter(([, i]) => i >= 0);
  if (!ix.length) return;
  rows.slice(1).forEach((r) => { const t = findTeacher(String(r[n] || '').trim()); if (t) ix.forEach(([c, i]) => { const v = String(r[i] ?? '').trim(); if (v) t[tcKey(c)] = v; }); });
  commit();
};

// استبيان بيانات المعلمات: يمكن ربط السؤال بعمود إضافي
Object.defineProperty(SV_TARGETS.teacher, 'fields', { configurable: true, enumerable: true, get: () => [['name', 'اسم المعلمة'], ['subject', 'التخصص'], ['phone', 'الجوال'], ['email', 'البريد الإلكتروني'], ...tCols().map((c) => [tcKey(c), c.label])] });
