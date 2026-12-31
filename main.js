// المساعد الإداري — البرنامج المثبَّت (Electron)
// الواجهة كاملة داخل مجلد app وتعمل دون متصفح؛ البيانات محفوظة داخل البرنامج على الجهاز.
const { app, BrowserWindow, ipcMain, shell, Menu, session, net, dialog, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { exec, execFileSync } = require('child_process');

const APP_ID = 'sa.school.madrasa-assistant';
// تُنشر ملفات التثبيت في Releases بالمستودع الجديد (منظمة باسم البرنامج)، والقديم احتياطاً قبل النقل (GitHub يحوّل منه بعد النقل)
const UPDATE_REPOS = ['madrasa-assistant/app', 'khaleljo55/madrasa-assistant'];
let win = null;

// الفحص الآلي أثناء البناء يعمل بملف تعريف مؤقت منفصل، فلا يتعارض مع البرنامج المفتوح ولا يلمس بياناته
if (process.argv.some((a) => a.startsWith('--smoke-test='))) app.setPath('userData', path.join(app.getPath('temp'), 'madrasa-smoke-profile'));

// نسخة واحدة فقط من البرنامج
if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1000,
    minHeight: 640,
    title: 'المساعد الإداري',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    backgroundColor: '#f4f6f5',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
      plugins: true, // عارض PDF المدمج
    },
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { win.maximize(); win.show(); });

  // قبل الإغلاق: نطلب من الواجهة حفظ آخر التعديلات ثم نغلق (حماية من فقد آخر تعديل)
  let flushed = false;
  win.on('close', (e) => {
    if (flushed || smokeArg) return;
    e.preventDefault();
    const done = () => { flushed = true; if (!win.isDestroyed()) win.close(); };
    ipcMain.once('app:flushed', done);
    win.webContents.send('app:flush');
    setTimeout(done, 1500);
  });

  // الروابط: صفحات الإنترنت (Gmail وغيرها) تُفتح في المتصفح الافتراضي، والملفات الداخلية (PDF وصور) في نافذة عرض
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return {
      action: 'allow',
      overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: path.join(__dirname, 'build', 'icon.ico'), webPreferences: { plugins: true, sandbox: true } },
    };
  });
  // منع الانتقال خارج البرنامج
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });
}

// التنزيلات تُحفظ مباشرة في مجلد «التنزيلات» دون سؤال، باسم لا يستبدل ملفاً موجوداً
function uniquePath(dir, name) {
  const ext = path.extname(name), base = path.basename(name, ext);
  let p = path.join(dir, name), i = 2;
  while (fs.existsSync(p)) p = path.join(dir, `${base} (${i++})${ext}`);
  return p;
}
function setupDownloads() {
  session.defaultSession.on('will-download', (_e, item) => {
    const target = uniquePath(app.getPath('downloads'), item.getFilename());
    item.setSavePath(target);
    item.once('done', (_ev, state) => {
      if (state === 'completed' && win && !win.isDestroyed()) win.webContents.send('download:done', { name: path.basename(target), path: target });
    });
  });
}

// فحص آلي يُستخدم أثناء البناء فقط: يفتح البرنامج، ويتأكد أن الواجهة تعمل، ويحفظ تقريراً وصورة ثم يغلق
const smokeArg = process.argv.find((a) => a.startsWith('--smoke-test='));
function runSmokeTest(outDir) {
  const errors = [];
  const report = (data) => { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, 'smoke.json'), JSON.stringify(data, null, 2)); };
  win.webContents.on('console-message', (_e, level, message) => { if (level >= 3) errors.push(message); });
  win.webContents.on('render-process-gone', (_e, d) => { report({ ok: false, reason: 'renderer gone', details: d }); app.exit(1); });
  win.webContents.once('did-finish-load', () => {
    setTimeout(async () => {
      try {
        const res = await win.webContents.executeJavaScript(`(async () => {
          const out = { title: document.title, navItems: document.querySelectorAll('.nav-item').length, hasDb: typeof db === 'object' && !!db };
          const views = ['dashboard','tasks','calendar','report','stats','letters','present','mail','circulars','meetings','sms','visitors','teachers','students','csManage','timetable','absence','subs','entries','duties','assembly','break','occasions','visits','library','quran','tools','settings','acad','perf'];
          out.views = {};
          for (const v of views) { try { go(v); await new Promise(r => setTimeout(r, 150)); out.views[v] = document.querySelector('#view').innerHTML.length > 50; } catch (e) { out.views[v] = 'ERR ' + e.message; } }
          go('dashboard');
          // حفظ واسترجاع من قاعدة البيانات
          db.teachers.push({ id: 'smoke', name: 'اختبار' }); commit(); await new Promise(r => setTimeout(r, 900));
          const back = await IDB.get('kv', 'db'); out.persist = !!(back && back.teachers.some(t => t.id === 'smoke'));
          db.teachers = db.teachers.filter(t => t.id !== 'smoke'); commit(); await new Promise(r => setTimeout(r, 600));
          out.native = !!window.madrasaNative; out.voice = !!api.voiceStart; out.dirPicker = typeof showDirectoryPicker === 'function';
          return out;
        })()`);
        const img = await win.webContents.capturePage();
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'screenshot.png'), img.toPNG());
        const ok = res.hasDb && res.persist && res.native && Object.values(res.views).every((v) => v === true) && errors.filter((m) => !/Failed to load resource/.test(m)).length === 0;
        report({ ok, electron: process.versions.electron, ...res, errors });
        app.exit(ok ? 0 : 1);
      } catch (e) { report({ ok: false, reason: e.message, errors }); app.exit(1); }
    }, 2500);
  });
}

app.whenReady().then(() => {
  app.setAppUserModelId(APP_ID); // لظهور الإشعارات باسم البرنامج في ويندوز
  Menu.setApplicationMenu(null);
  setupDownloads();
  createWindow();
  if (smokeArg) runSmokeTest(smokeArg.split('=')[1]);
});
app.on('window-all-closed', () => app.quit());

ipcMain.handle('open:path', (_e, p) => shell.openPath(String(p)));
// فتح رسالة نصية جاهزة في تطبيق الرسائل (Phone Link) — رقم ونص فقط
ipcMain.handle('open:sms', (_e, u) => { if (!/^sms:\+?\d{8,15}\?body=[^\s]*$/.test(String(u))) return false; shell.openExternal(String(u)); return true; });
ipcMain.handle('app:version', () => app.getVersion());
// 🎨 المستندات: PDF بالقالب ومرقّم الصفحات «صفحة X من Y» (محرك البرنامج لا يدعم الترقيم في الطباعة المباشرة)
ipcMain.handle('doc:pdf', async (_e, html, footer) => {
  const tmp = path.join(app.getPath('temp'), `madrasa-doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.html`);
  fs.writeFileSync(tmp, String(html));
  const w = new BrowserWindow({ show: false, width: 900, height: 1200, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  try {
    await w.loadFile(tmp);
    try { await w.webContents.executeJavaScript('document.fonts.ready.then(() => true)'); } catch {}
    const pdf = await w.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: String(footer || '<span></span>') });
    return pdf;
  } finally { w.destroy(); fs.rm(tmp, { force: true }, () => {}); }
});

// ───────── المزامنة التلقائية عبر OneDrive / Google Drive ─────────
// يكتشف البرنامج مجلد السحابة المسجّل على هذا الجهاز ويزامن داخل مجلد فرعي باسم البرنامج.
// كل جهاز يستخدم حسابه المسجّل؛ لا توجد أي صلاحيات أو روابط مخزّنة داخل البرنامج.
const SYNC_DIRNAME = 'بيانات المساعد الإداري';
let syncRoot = null; // المسار الوحيد المسموح بالقراءة والكتابة فيه
const isDir = (p) => { try { return !!p && fs.statSync(p).isDirectory(); } catch { return false; } };
// قراءة حسابات OneDrive المسجّلة في ويندوز (الإيميل ومجلد كل حساب) من سجل النظام
function parseOneDriveAccounts(text) {
  const out = []; let cur = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (/^HKEY_/i.test(line.trim())) { cur = { key: line.trim() }; out.push(cur); continue; }
    const m = line.match(/^\s+(\S+)\s+REG_\w+\s+(.*)$/);
    if (m && cur) cur[m[1]] = m[2].trim();
  }
  return out.filter((a) => a.UserEmail && a.UserFolder).map((a) => ({ email: a.UserEmail.trim().toLowerCase(), folder: a.UserFolder.trim(), business: /Business/i.test(a.key) }));
}
function oneDriveAccounts() {
  if (process.platform !== 'win32') return [];
  try { return parseOneDriveAccounts(execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\OneDrive\\Accounts', '/s'], { encoding: 'utf8', windowsHide: true, timeout: 5000 })); } catch { return []; }
}
const samePath = (a, b) => path.resolve(String(a)).toLowerCase() === path.resolve(String(b)).toLowerCase();
function detectClouds() {
  const out = [], seen = new Set(), accts = oneDriveAccounts();
  const add = (kind, label, base, email) => {
    if (!isDir(base) || seen.has(base.toLowerCase())) return;
    seen.add(base.toLowerCase());
    const acc = kind === 'onedrive' ? accts.find((a) => samePath(a.folder, base)) : null;
    out.push({ kind, label, base, email: email || acc?.email || '', path: path.join(base, SYNC_DIRNAME), exists: isDir(path.join(base, SYNC_DIRNAME)) });
  };
  const env = process.env, home = app.getPath('home');
  accts.forEach((a) => add('onedrive', a.business ? 'OneDrive (العمل)' : 'OneDrive', a.folder, a.email));
  add('onedrive', 'OneDrive', env.OneDriveConsumer || '');
  add('onedrive', 'OneDrive', env.OneDrive || '');
  add('onedrive', 'OneDrive (العمل)', env.OneDriveCommercial || '');
  add('onedrive', 'OneDrive', path.join(home, 'OneDrive'));
  if (process.platform === 'win32') {
    for (const L of 'GHIJKLMNOPQRSTUVWXYZ') for (const n of ['My Drive', 'ملفاتي', 'Mon Drive']) add('gdrive', 'Google Drive', `${L}:\\${n}`);
  }
  add('gdrive', 'Google Drive', path.join(home, 'Google Drive', 'My Drive'));
  if (!isDir(path.join(home, 'Google Drive', 'My Drive'))) add('gdrive', 'Google Drive', path.join(home, 'Google Drive'));
  return out;
}
// إعدادات خاصة بالمدرسة تُضاف إلى ملف التثبيت عند البناء ولا تُرفع إلى GitHub (مثل إيميل حساب المزامنة)
ipcMain.handle('app:config', () => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'school.config.json'), 'utf8')); } catch { return {}; } });
function safePath(rel) {
  if (!syncRoot) throw new Error('المزامنة غير مفعّلة');
  const p = path.resolve(syncRoot, String(rel));
  if (p !== syncRoot && !p.startsWith(syncRoot + path.sep)) throw new Error('مسار غير مسموح');
  return p;
}
ipcMain.handle('sync:detect', () => detectClouds());
// ─── النسخة الاحتياطية اليومية ───
// تُكتب في مجلد المزامنة (OneDrive للحساب المعتمد) وفي Google Drive إن وُجد، وإلا في «المستندات». يُحتفظ بآخر 30 نسخة.
const BK_RE = /^نسخة-\d{4}-\d{2}-\d{2}\.json$/;
let lastBackupDir = null;
function backupTargets() {
  const t = [];
  if (syncRoot) t.push(path.join(syncRoot, 'النسخ الاحتياطية'));
  else {
    // المزامنة المشفّرة لا تستخدم مجلد OneDrive، لكن النسخ اليومية تبقى فيه (حساب المدرسة المعتمد إن وُجد)
    let want = ''; try { want = String(JSON.parse(fs.readFileSync(path.join(__dirname, 'school.config.json'), 'utf8')).syncEmail || '').toLowerCase(); } catch { }
    const ods = detectClouds().filter((c) => c.kind === 'onedrive');
    const od = (want && ods.find((c) => c.email === want)) || (!want && ods[0]);
    if (od) t.push(path.join(od.base, SYNC_DIRNAME, 'النسخ الاحتياطية'));
  }
  const g = detectClouds().find((c) => c.kind === 'gdrive' && !(syncRoot && syncRoot.toLowerCase().startsWith(c.base.toLowerCase())));
  if (g) t.push(path.join(g.base, 'نسخ المساعد الإداري الاحتياطية'));
  if (!t.length) t.push(path.join(app.getPath('documents'), 'المساعد الإداري', 'النسخ الاحتياطية'));
  return t;
}
ipcMain.handle('backup:daily', (_e, day, text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day))) return { ok: false, error: 'تاريخ غير صحيح' };
  const done = [], errors = [];
  for (const dir of backupTargets()) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const f = path.join(dir, `نسخة-${day}.json`);
      fs.writeFileSync(f + '.tmp', String(text)); fs.renameSync(f + '.tmp', f);
      const old = fs.readdirSync(dir).filter((n) => BK_RE.test(n)).sort().reverse().slice(30);
      old.forEach((n) => { try { fs.unlinkSync(path.join(dir, n)); } catch { } });
      done.push(dir); lastBackupDir = dir;
    } catch (e) { errors.push(dir + ': ' + e.message); }
  }
  return { ok: done.length > 0, dirs: done, error: errors.join(' | ') };
});
ipcMain.handle('backup:open', () => { const d = lastBackupDir || backupTargets()[0]; fs.mkdirSync(d, { recursive: true }); shell.openPath(d); return d; });
ipcMain.handle('backup:targets', () => backupTargets());
require('./sms-main')({ app, ipcMain, net, safeStorage });
require('./mail-main')({ app, ipcMain, safeStorage, shell });
ipcMain.handle('app:focus', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } return true; });
module.exports = { parseOneDriveAccounts };
ipcMain.handle('sync:setRoot', (_e, base) => {
  // يُقبل فقط مجلد سحابة مكتشف على هذا الجهاز أو مجلد اختاره المستخدم بنفسه من نافذة الاختيار
  const ok = detectClouds().some((c) => c.base === base) || pickedBases.has(base) || isDir(path.join(String(base), SYNC_DIRNAME));
  if (!ok || !isDir(base)) return { ok: false, error: 'المجلد غير متاح على هذا الجهاز' };
  const root = path.join(base, SYNC_DIRNAME);
  fs.mkdirSync(path.join(root, 'library'), { recursive: true });
  syncRoot = path.resolve(root);
  return { ok: true, path: syncRoot };
});
const pickedBases = new Set();
ipcMain.handle('sync:pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'اختيار مجلد المزامنة', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  const base = r.filePaths[0].endsWith(SYNC_DIRNAME) ? path.dirname(r.filePaths[0]) : r.filePaths[0];
  pickedBases.add(base);
  return base;
});
ipcMain.handle('sync:clear', () => { syncRoot = null; return true; });
ipcMain.handle('sync:readText', (_e, rel) => { try { return fs.readFileSync(safePath(rel), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } });
ipcMain.handle('sync:writeText', (_e, rel, text) => { const p = safePath(rel); fs.writeFileSync(p + '.tmp', String(text)); fs.renameSync(p + '.tmp', p); return true; });
ipcMain.handle('sync:readBin', (_e, rel) => { try { return fs.readFileSync(safePath(rel)); } catch { return null; } });
ipcMain.handle('sync:writeBin', (_e, rel, data) => { const p = safePath(rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.from(data)); return true; });
ipcMain.handle('sync:list', (_e, rel) => { try { return fs.readdirSync(safePath(rel)); } catch { return []; } });

// ───────── التحديث التلقائي ─────────
// يقرأ أحدث إصدار منشور في GitHub Releases، ويقارنه بالإصدار الحالي، وينزّل ملف التثبيت ويشغّله.
const verParts = (v) => String(v || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
function isNewer(a, b) { const x = verParts(a), y = verParts(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }
ipcMain.handle('update:check', async () => {
  try {
    let r;
    for (const repo of UPDATE_REPOS) { r = await net.fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { 'User-Agent': 'MadrasaAssistant', Accept: 'application/vnd.github+json' } }); if (r.status !== 404) break; }
    if (r.status === 404) return { available: false, current: app.getVersion(), none: true };
    if (!r.ok) return { available: false, error: 'HTTP ' + r.status };
    const j = await r.json();
    const asset = (j.assets || []).find((a) => /\.exe$/i.test(a.name));
    const version = String(j.tag_name || '').replace(/^v/i, '');
    if (!asset || !isNewer(version, app.getVersion())) return { available: false, current: app.getVersion(), latest: version };
    return { available: true, version, url: asset.browser_download_url, size: asset.size, notes: j.body || '' };
  } catch (e) { return { available: false, error: e.message }; }
});
// ─── التحديث التلقائي (1.2.0) ───
// يُنزَّل التحديث في الخلفية، ثم يُثبَّت بصمت (دون نوافذ) عند إغلاق البرنامج، أو فوراً بطلب الواجهة مع إعادة الفتح.
// المثبّت لكل مستخدم (perMachine=false) فلا يطلب صلاحية المسؤول، والبيانات في userData لا تُمس.
const UPDATE_URL_RE = /^https:\/\/(github\.com|objects\.githubusercontent\.com|release-assets\.githubusercontent\.com)\//;
let pendingUpdate = null, applyOnQuit = false, relaunchAfter = false;
async function downloadUpdate(url, version, size) {
  if (!UPDATE_URL_RE.test(String(url))) throw new Error('رابط غير موثوق');
  const file = path.join(app.getPath('temp'), `Madrasa-Assistant-Setup-${String(version).replace(/[^\d.]/g, '')}.exe`);
  try { if (size && fs.statSync(file).size === size) return file; } catch { } // نُزّل سابقاً
  const r = await net.fetch(url, { headers: { 'User-Agent': 'MadrasaAssistant' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const total = Number(r.headers.get('content-length')) || size || 0;
  const tmp = file + '.part', out = fs.createWriteStream(tmp);
  const reader = r.body.getReader(); let got = 0, lastPct = -1;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    got += value.length; out.write(Buffer.from(value));
    const pct = total ? Math.floor((got / total) * 100) : 0;
    if (pct !== lastPct && win && !win.isDestroyed()) { lastPct = pct; win.webContents.send('update:progress', pct); }
  }
  await new Promise((res, rej) => out.end((err) => (err ? rej(err) : res())));
  if (total && got < total) { try { fs.unlinkSync(tmp); } catch { } throw new Error('التنزيل غير مكتمل'); }
  fs.renameSync(tmp, file);
  return file;
}
ipcMain.handle('update:download', async (_e, url, version, size) => {
  try { const file = await downloadUpdate(url, version, size); pendingUpdate = { file, version }; return { ok: true, version }; } catch (e) { return { ok: false, error: e.message }; }
});
// تثبيت الآن: نغلق النافذة (فتُحفظ آخر التعديلات) ثم يعمل المثبّت بصمت ويعيد فتح البرنامج
ipcMain.handle('update:apply', () => {
  if (!pendingUpdate) return { ok: false, error: 'لا يوجد تحديث جاهز' };
  applyOnQuit = true; relaunchAfter = true;
  setTimeout(() => { if (win && !win.isDestroyed()) win.close(); else app.quit(); }, 300);
  return { ok: true };
});
ipcMain.handle('update:pending', () => (pendingUpdate ? { version: pendingUpdate.version } : null));
app.on('will-quit', () => {
  if (!pendingUpdate || smokeArg) return;
  if (!applyOnQuit && !autoInstallOnQuit()) return;
  try {
    const args = ['/S']; if (relaunchAfter) args.push('--force-run');
    require('child_process').spawn(pendingUpdate.file, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } catch (e) { console.error('update apply failed', e); }
});
let autoInstallFlag = true;
const autoInstallOnQuit = () => autoInstallFlag;
ipcMain.handle('update:auto', (_e, v) => { autoInstallFlag = v !== false; return autoInstallFlag; });
// التحديث اليدوي القديم (يبقى للتوافق): تنزيل ثم تثبيت مع إعادة الفتح
ipcMain.handle('update:install', async (_e, url) => {
  try { const file = await downloadUpdate(url, 'manual', 0); pendingUpdate = { file, version: 'manual' }; applyOnQuit = true; relaunchAfter = true; setTimeout(() => { if (win && !win.isDestroyed()) win.close(); }, 600); return { ok: true }; }
  catch (e) { return { ok: false, error: e.message }; }
});
ipcMain.handle('show:folder', (_e, p) => shell.showItemInFolder(String(p)));

// ───────── الإملاء الصوتي ─────────
// محرّك التعرّف على الصوت العربي متاح في متصفح Edge، فيفتح البرنامج نافذة صغيرة فيه
// وترسل النص مباشرة إلى الحقل المحدد داخل البرنامج.
let voiceServer = null, voicePort = null;
function startVoiceServer() {
  return new Promise((resolve, reject) => {
    if (voiceServer) return resolve(voicePort);
    const html = fs.readFileSync(path.join(__dirname, 'app', 'voice.html'));
    voiceServer = http.createServer((req, res) => {
      if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(html);
      }
      if (req.method === 'POST' && req.url === '/text') {
        let body = '';
        req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy(); });
        req.on('end', () => {
          try {
            const msg = JSON.parse(body);
            if (win && !win.isDestroyed()) {
              win.webContents.send('voice:text', msg);
              if (msg.done) { if (win.isMinimized()) win.restore(); win.focus(); }
            }
          } catch { /* تجاهل */ }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end('{"ok":true}');
        });
        return;
      }
      res.writeHead(404); res.end();
    });
    const tryListen = (port) => {
      voiceServer.once('error', (err) => { if (port !== 0) tryListen(0); else reject(err); });
      voiceServer.listen(port, '127.0.0.1', () => { voicePort = voiceServer.address().port; resolve(voicePort); });
    };
    tryListen(47321);
  });
}
ipcMain.handle('voice:start', async (_e, lang) => {
  const port = await startVoiceServer();
  const url = `http://127.0.0.1:${port}/?lang=${encodeURIComponent(lang || 'ar-SA')}`;
  if (process.platform === 'win32') exec(`start "" msedge "${url}"`, (err) => { if (err) shell.openExternal(url); });
  else shell.openExternal(url);
  return true;
});
