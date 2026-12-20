// いつでも日本語教室：評価と利用状況の送り先（Google Apps Script のウェブアプリ）
// 置き方は 評価と利用状況.md の「送り先を置く」。このスクリプトは、届いた数を スプレッドシートに 書くだけ。
// ・名前・会社・IPアドレスは 受け取らない（Apps Script は 送った人の IP を スクリプトに 渡さない）。
// ・届くのは、端末で 作った 意味のない 番号（XXXX-XXXX）と、使い方の 数・評価・声・（引き継ぎを 選んだ 人の）続き。
// ・「消して ほしい」が 届いたら、その 番号の 行を ぜんぶ 消す。

const SHEETS = {
  use:   ['受けた日時', 'id', '日付', '言語', '版', '秒', '回ごとの秒', '終えた回', 'チェック（1回目でできた数/問題数）'],
  q:     ['id', '日付', '回', '問題', '1回目で合った', '訳を見た'],
  rate:  ['受けた日時', 'id', '回', 'わかりやすい(1-3)', '使えそう(1-3)', '日付', '使う人'],
  voice: ['受けた日時', 'id', '言語', '回', '声'],
  prof:  ['id', '更新', '言語', 'lv', 'jlpt', 'reg', 'job', 'st', 'yrs', 'cls'],
  sync:  ['id', '更新', '続き1', '続き2', '続き3', '続き4']
};
const IDRE = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
const PROFK = ['lv', 'jlpt', 'reg', 'job', 'st', 'yrs', 'cls'];

function sh(n) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); s.appendRow(SHEETS[n]); s.setFrozenRows(1); }
  return s;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function num(x, max) { x = Math.round(Number(x) || 0); return Math.max(0, Math.min(max, x)); }
function txt(x, n) { x = String(x == null ? '' : x).slice(0, n); return /^[=+\-@]/.test(x) ? "'" + x : x; }  // 式として読まれないように
function day(x) { return /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : ''; }

function doPost(e) {
  const raw = (e && e.postData && e.postData.contents) || '';
  if (raw.length > 300000) return out({ ok: false });
  let o; try { o = JSON.parse(raw); } catch (x) { return out({ ok: false }); }
  if (!o || !IDRE.test(o.id || '')) return out({ ok: false });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (o.t === 'put') put(o);
    else if (o.t === 'get') return get(o.id);
    else if (o.t === 'del') del(o.id);
    else return out({ ok: false });
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
function doGet() { return out({ ok: true, app: 'itsudemo' }); }

function put(o) {
  const now = new Date(), id = o.id, lang = txt(o.lang, 4), v = txt(o.v, 20);
  if (o.days && typeof o.days === 'object') {
    const U = [], Q = [];
    Object.keys(o.days).slice(0, 60).forEach(k => {
      const d = o.days[k] || {}, dd = day(k); if (!dd) return;
      U.push([now, id, dd, lang, v, num(d.sec, 86400), txt(JSON.stringify(d.ls || {}), 2000), txt((d.done || []).join(' '), 500), txt(JSON.stringify(d.chk || {}), 500)]);
      Object.keys(d.q || {}).slice(0, 500).forEach(qk => {
        const m = qk.match(/^(\d+):(\w+)$/); if (!m) return;
        const a = d.q[qk] || [];
        Q.push([id, dd, Number(m[1]), m[2], num(a[0], 1), num(a[1], 1)]);
      });
    });
    if (U.length) sh('use').getRange(sh('use').getLastRow() + 1, 1, U.length, U[0].length).setValues(U);
    if (Q.length) sh('q').getRange(sh('q').getLastRow() + 1, 1, Q.length, Q[0].length).setValues(Q);
  }
  (o.rate || []).slice(0, 100).forEach(r => sh('rate').appendRow([now, id, num(r.no, 99999), num(r.c, 3), num(r.u, 3), day(r.d), r.r === 't' ? '先生' : '学ぶ人']));
  (o.voice || []).slice(0, 20).forEach(x => sh('voice').appendRow([now, x.id === true ? id : '', lang, num(x.no, 99999), txt(x.t, 1000)]));
  if (o.prof && typeof o.prof === 'object') upsert('prof', id, [id, now, lang].concat(PROFK.map(k => num(o.prof[k], 20))));
  if (o.prog) {
    const j = JSON.stringify(o.prog), parts = [];
    for (let i = 0; i < 4; i++) parts.push(j.slice(i * 45000, (i + 1) * 45000));
    if (j.length <= 180000) upsert('sync', id, [id, now].concat(parts));
  }
}
function upsert(n, id, row) {
  const s = sh(n), ids = s.getRange(1, 1, s.getLastRow(), 1).getValues().map(r => r[0]);
  const i = ids.indexOf(id);
  if (i > 0) s.getRange(i + 1, 1, 1, row.length).setValues([row]); else s.appendRow(row);
}
function get(id) {
  // 番号の 当てずっぽうを 防ぐ：見つからない 問い合わせが 1時間に 100回を こえたら、しばらく 答えない
  const c = CacheService.getScriptCache(), miss = Number(c.get('miss') || 0);
  if (miss > 100) return out({ ok: false });
  const s = sh('sync'), v = s.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] === id) {
    const p = sh('prof').getDataRange().getValues().find(r => r[0] === id);
    const prof = p ? Object.fromEntries(PROFK.map((k, j) => [k, p[3 + j]])) : null;
    return out({ ok: true, prog: JSON.parse(v[i].slice(2).join('')), prof });
  }
  c.put('miss', String(miss + 1), 3600);
  return out({ ok: true, prog: null });
}
function del(id) {
  const col = { use: 1, q: 0, rate: 1, voice: 1, prof: 0, sync: 0 };
  Object.keys(col).forEach(n => {
    const s = sh(n), v = s.getDataRange().getValues();
    const keep = v.filter((r, i) => i === 0 || r[col[n]] !== id);
    if (keep.length === v.length) return;
    s.clearContents(); s.getRange(1, 1, keep.length, keep[0].length).setValues(keep);
  });
}

// ── 集計（週に1回、自動で「集計」シートを作り直す。5人より少ない ます目は 数を 出さない）──
function makeSummary() {
  const MIN = 5, since = new Date(Date.now() - 28 * 864e5), ss = SpreadsheetApp.getActive();
  const use = sh('use').getDataRange().getValues().slice(1).filter(r => new Date(r[0]) >= since);
  const q = sh('q').getDataRange().getValues().slice(1).filter(r => new Date(r[1]) >= since);
  const rate = sh('rate').getDataRange().getValues().slice(1);
  const prof = sh('prof').getDataRange().getValues().slice(1);
  const ids = new Set(use.map(r => r[1]));
  const cnt = n => n === 0 ? 0 : n < MIN ? '5人未満' : n;
  const rows = [['いつでも日本語教室 集計（' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd') + '、この4週間）'], [],
    ['使った端末の数', cnt(ids.size)], []];
  // 自己申告の 分布（使った端末だけ）
  const LAB = {
    lang: null, lv: ['答えない', 'ひらがなまだ', 'ひらがな読める', 'あいさつ', '仕事少し', 'たいてい'],
    jlpt: ['答えない', 'なし', 'N5', 'N4', 'N3', 'N2', 'N1'],
    reg: ['答えない', '北海道', '東北', '関東', '中部', '近畿', '中国', '四国', '九州・沖縄', '国外:ベトナム', '国外:インドネシア', '国外:ミャンマー', '国外:中国', '国外:そのほか'],
    job: ['答えない', '製造(食品)', '製造(縫製)', '製造(金属)', '製造(他)', '建設・内装', '介護', '農業・漁業', '外食・宿泊', '清掃', 'そのほか'],
    st: ['答えない', '技能実習', '特定技能', '育成就労', 'そのほか'], yrs: ['答えない', '1年未満', '1〜3年', '3年超', 'まだ来日前'], cls: ['答えない', '教室あり', '教室なし']
  };
  const P = prof.filter(r => ids.has(r[0]));
  const langs = {}; use.forEach(r => { langs[r[3]] = langs[r[3]] || new Set(); langs[r[3]].add(r[1]); });
  rows.push(['ことば', '端末の数']); Object.keys(langs).forEach(k => rows.push([k || '（なし）', cnt(langs[k].size)])); rows.push([]);
  PROFK.forEach((k, j) => {
    rows.push([k, '端末の数']);
    const m = {}; P.forEach(r => { const v = Number(r[3 + j]) || 0; m[v] = (m[v] || 0) + 1; });
    LAB[k].forEach((name, v) => rows.push([name, cnt(m[v] || 0)])); rows.push([]);
  });
  // 回ごと
  const L = {};
  use.forEach(r => { const ls = JSON.parse(r[6] || '{}'); Object.keys(ls).forEach(no => { const x = L[no] = L[no] || { ids: new Set(), sec: 0, done: new Set() }; x.ids.add(r[1]); x.sec += Number(ls[no]) || 0; });
    String(r[7]).split(' ').filter(Boolean).forEach(no => { const x = L[no] = L[no] || { ids: new Set(), sec: 0, done: new Set() }; x.done.add(r[1]); }); });
  // 顔マーク：学ぶ人と 先生・支援者を 分けて 数える（前の 版の 行は 学ぶ人）。先生の 評価は 自己申告と 結びつかないので、少なくても 数を 出す
  const R = {}, RT = {}; rate.forEach(r => { const M = r[6] === '先生' ? RT : R, x = M[r[2]] = M[r[2]] || { n: 0, c: 0, u: 0 }; x.n++; x.c += r[3]; x.u += r[4]; });
  rows.push(['回', '使った端末', '1台あたりの分', '終えた端末', '評価の数', 'わかりやすい(平均1-3)', '使えそう(平均1-3)', '先生の評価の数', '先生:わかりやすい', '先生:使えそう']);
  Object.keys(R).concat(Object.keys(RT)).forEach(no => { L[no] = L[no] || { ids: new Set(), sec: 0, done: new Set() }; });
  const av = (x, k) => x.n < MIN ? '' : Math.round(x[k] / x.n * 100) / 100;
  Object.keys(L).sort((a, b) => a - b).forEach(no => { const x = L[no], r = R[no] || { n: 0 }, n = x.ids.size;
    const t = RT[no] || { n: 0 };
    rows.push([Number(no), cnt(n), n < MIN ? '' : Math.round(x.sec / 60 / n * 10) / 10, cnt(x.done.size), cnt(r.n), av(r, 'c'), av(r, 'u'), t.n, t.n ? Math.round(t.c / t.n * 100) / 100 : '', t.n ? Math.round(t.u / t.n * 100) / 100 : '']); });
  rows.push([]);
  // 問題ごと：1回目で 合った 割合が 低い 順
  const Qm = {}; q.forEach(r => { const k = r[2] + ':' + r[3], x = Qm[k] = Qm[k] || { n: 0, ok: 0, tr: 0 }; x.n++; x.ok += r[4]; x.tr += r[5]; });
  rows.push(['問題（回:id）', '答えた数', '1回目で合った割合', '訳を見た割合']);
  Object.keys(Qm).filter(k => Qm[k].n >= MIN).sort((a, b) => Qm[a].ok / Qm[a].n - Qm[b].ok / Qm[b].n)
    .forEach(k => { const x = Qm[k]; rows.push([k, x.n, Math.round(x.ok / x.n * 100) + '%', Math.round(x.tr / x.n * 100) + '%']); });
  const w = Math.max(...rows.map(r => r.length));
  const s = ss.getSheetByName('集計') || ss.insertSheet('集計', 0);
  s.clearContents(); s.getRange(1, 1, rows.length, w).setValues(rows.map(r => r.concat(Array(w - r.length).fill(''))));
}
// 最初に 1回だけ 実行する：シートを 作り、週に1回（月曜の朝）の 集計を 予約する
function setup() {
  Object.keys(SHEETS).forEach(n => { const s = sh(n); s.getRange(1, 1, 1, SHEETS[n].length).setValues([SHEETS[n]]); });  // 見出しを 今の 版に そろえる
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('makeSummary').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(6).create();
  makeSummary();
}
