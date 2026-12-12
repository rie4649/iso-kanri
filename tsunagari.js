/* 版 12/12-14：アプリのつながり（ISO管理の tsunagari.html と、環境への取り組み show.html の入口で同じものを使う）
   TSG.render(要素, db, { show:true })  … show:true は見せる側。ISO管理の中の画面へは飛ばず、機械作業の件数は出さない(まだ紹介に出せる段階ではないため)
   件数は1日1回だけ数えて、この端末に覚える(localStorage tsunagariN_日付) */
(function(){
const G = "https://rie4649.github.io/";
const CSS = `
.tsg .sec { font-size:17px; font-weight:800; color:#1e3a5f; margin:18px 0 8px; display:flex; align-items:center; gap:8px; }
.tsg .sec .dot { width:12px; height:12px; border-radius:50%; display:inline-block; }
.tsg .row { display:grid; grid-template-columns:minmax(0,1fr) 46px minmax(0,1fr); align-items:stretch; margin:0 0 10px; }
.tsg .box { border-radius:12px; padding:10px 12px; border:1.5px solid; display:flex; flex-direction:column; justify-content:center; min-height:64px; }
.tsg .box.ck { cursor:pointer; } .tsg .box.ck:hover { filter:brightness(.97); }
.tsg .box b { font-size:15.5px; } .tsg .box small { font-size:12.5px; opacity:.85; margin-top:2px; }
.tsg .app { background:#e1f5ee; border-color:#0f6e56; color:#04342c; }
.tsg .iso { background:#eeedfe; border-color:#534ab7; color:#26215c; }
.tsg .out { background:#faece7; border-color:#993c1d; color:#4a1b0c; }
.tsg .gray { background:#f1f5f9; border-color:#94a3b8; color:#334155; }
.tsg .arw { display:flex; align-items:center; justify-content:center; font-size:22px; color:#64748b; font-weight:800; }
.tsg .num { display:inline-block; margin-top:6px; font-size:13px; font-weight:800; background:#fff; border-radius:999px; padding:2px 10px; align-self:flex-start; color:#1e3a5f; border:1px solid #cbd5e1; }
.tsg .num.wait { color:#94a3b8; font-weight:600; }
.tsg .out-row { display:grid; grid-template-columns:150px 46px minmax(0,1fr); margin:0 0 10px; align-items:stretch; }
.tsg .items { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; }
.tsg .items span, .tsg .items a { font-size:13px; background:#fff; border:1px solid #e3b7a6; color:#712b13; border-radius:8px; padding:4px 9px; text-decoration:none; }
.tsg .items a:hover { background:#fff3ee; }
.tsg .hub { text-align:center; margin:4px 0 0; } .tsg .hub .box { display:inline-flex; min-width:260px; align-items:center; }
.tsg .note { font-size:12.5px; color:#64748b; margin:4px 0 0; line-height:1.6; }
@media (max-width:640px){ .tsg .out-row { grid-template-columns:minmax(0,1fr); } .tsg .out-row .arw { display:none; } .tsg .row { grid-template-columns:minmax(0,1fr) 30px minmax(0,1fr); } }`;
/* 受け取るもの：[キー, アプリ名, アプリでやること, アプリのURL, ⇄か, ISOで受け取るもの, その説明, ISOの画面] */
const IN = [
  ["tenken", "点検ラクラク", "毎朝の車両点検・不具合報告", G+"tenken-rakuraku/", 1, "点検の記録・ひとこと周知", "点検の実績・車両の不具合と修理", "show.html#tenkenNum"],
  ["denwa", "電話依頼", "お客さまの依頼", G+"denwa-irai/", 0, "苦情・顧客対応", "苦情の候補を見つけて1回で記録", "custlog.html"],
  ["kikai", "機械作業", "現場での機械作業の予定", G+"kikai-sagyo/", 0, "今週のひとこと（機械作業の注意）", "機械作業のある週に、重機の注意を出す", "shuchi.html"],
  ["gyomu", "業務管理", "許可証・車両台帳・資格", G+"sharyo-daicho/", 0, "許可の期限・力量", "許可一覧・資格の一覧", "kyoka.html"],
  ["master", "共通マスタ管理", "従業員・車両・契約・就業カレンダー", G+"sekine-master/", 0, "従業員・車両・委託先", "名前・契約の数・休みの日", "plan.html#vendors"],
  ["tire", "タイヤ管理", "履き替え・交換", G+"sekine-tire/", 0, "車両の管理の記録", "環境への取り組みに件数が出る", "show.html#tenkenNum"],
  ["truck", "トラック管理", "社員研修・置き場・社内案内", G+"truck-kanri/", 0, "教育訓練の資料", "研修の中身をそのまま印刷", "kit.html"],
  ["soto", "外の情報シート", "法令・天気・道路・産廃・非鉄", "", 0, "法令レーダー", "新しい法令・通知を自動で拾う", "horei.html"]
];
/* 伝える相手：[相手, いつ, [[名前, 開く先], …]] */
const OUT = [
  ["現場のみんなへ", "毎日・毎週", [["今週のひとこと","shuchi.html"],["確認しました（手順書）","index.html#sec=manual"],["ひとこと問題","quiz.html"],["自覚教育","jikaku.html"],["新入社員研修","newhire.html"],["関根カレンダーにISOの予定",G+"denwa-irai/calendar.html"]]],
  ["社長・会社へ", "毎月・年1回", [["見直しの会議の資料","plan.html#review"],["年間サマリー","summary.html"],["軽油の分析報告書","dieselreport.html"],["毎月の記録の年間まとめ","trends.html"]]],
  ["視察・監査の人へ", "いつでも", [["環境への取り組み","show.html"],["規格マップ","show.html#isoMap"],["審査モード","show.html#shinsa"]]],
  ["お客さま・取引先へ", "聞かれたとき", [["委託先調査票の回答","survey.html"],["苦情への回答と記録","custlog.html"]]],
  ["行政へ", "期限のたびに", [["届出・報告の期限","reports.html"],["許可一覧","kyoka.html"],["法令の順守評価","horei.html"]]],
  ["スタック（司令室）へ", "毎月・見せるとき", [["月の任務報告","tsuki.html"],["見る側の連動","live.html"]]],
  ["次の担当者へ", "引き継ぐとき", [["ISOの引き継ぎ手帳","handover.html"],["直した履歴","history.html"]]]
];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
window.tsgGo = function(u){ if (!u) return; if (/^https?:/.test(u)) window.open(u, "_blank"); else location.href = u; };
function html(N, show){
  N = N || {};
  const num = k => (show && k === "kikai") ? '' : N[k] == null ? '<span class="num wait">数えています…</span>' : N[k] === "" ? '' : '<span class="num">'+esc(N[k])+'</span>';
  const ck = u => u ? ' ck" onclick="tsgGo(\''+u+'\')' : '"';
  return '<div class="sec"><span class="dot" style="background:#0f6e56"></span>現場のアプリ → ISO管理が受け取るもの</div>'+
    IN.map(([k, a, ad, au, both, i, idesc, iu]) =>
      '<div class="row"><div class="box app'+ck(au)+'><b>'+esc(a)+'</b><small>'+esc(ad)+'</small>'+num(k)+'</div>'+
      '<div class="arw">'+(both ? '⇄' : '→')+'</div>'+
      '<div class="box iso'+ck(show ? "" : iu)+'><b>'+esc(i)+'</b><small>'+esc(idesc)+'</small></div></div>').join("")+
    (show ? '' : '<div class="row"><div class="box gray ck" onclick="tsgGo(\''+G+'hikitorisaki-kanri/\')"><b>開くだけのアプリ</b><small>引取先管理・社内掲示板（データは受け取っていない）</small></div><div class="arw"></div><div></div></div>')+
    '<div class="hub"><div class="box iso" style="border-width:2px;"><b>規格マップ・やること</b><small>集まった記録で、ISOのどこが回っているかを自動で判定</small></div></div>'+
    '<div class="sec"><span class="dot" style="background:#993c1d"></span>ISO管理 → 伝える相手</div>'+
    OUT.map(([who, when, items], j) =>
      '<div class="out-row"><div class="box iso" style="min-height:0;"><b>ISO管理</b><small>'+esc(when)+'</small></div><div class="arw">→</div>'+
      '<div class="box out"><b>'+esc(who)+'</b>'+(j === 0 && N.note ? '<span class="num">'+esc(N.note)+'</span>' : '')+
      '<div class="items">'+items.map(([n, u]) => (show && !/^https?:/.test(u)) ? '<span>'+esc(n)+'</span>' : '<a href="#" onclick="tsgGo(\''+u+'\');return false;">'+esc(n)+'</a>').join("")+'</div></div></div>').join("")+
    '<p class="note">点検ラクラクだけは両方向です（記録を受け取り、「確認しました・ひとこと問題・今週のひとこと」を出す）。</p>';
}
async function count(db){
  const t = new Date(), day = t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate()), ck = "tsunagariN_" + day;
  try { const c = localStorage.getItem(ck); if (c) return JSON.parse(c); } catch(e){}
  const N = {}, y = t.getFullYear(), m = t.getMonth() + 1, ms0 = new Date(y, m - 1, 1), ym = y+"-"+pad(m), fy0 = (m >= 8 ? y : y - 1) + "-08-01";
  const safe = p => Promise.resolve(p).catch(e => { console.warn(e); return null; });
  const size = (q, f) => safe(q.get()).then(s => s ? (f ? s.docs.filter(d => f(d.data())).length : s.size) : null);
  const wk = (() => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); })();
  const [tk, live, log, mac, kyo, qua, emp, veh, cst, tire, les, seen] = await Promise.all([
    safe(window.TenkenStats ? TenkenStats.month(y, m) : null),
    safe(db.collection("phoneRequests").get()),
    safe(db.collection("phoneRequestLog").where("createdMs", ">=", ms0.getTime()).get()),
    safe(db.collection("calendarEvents").where("kind", "==", "machine").get()),
    size(db.collection("kyokaShoumei")),
    size(db.collection("qualifications")),
    size(db.collection("employees"), v => v.name && v.name !== "未選択"),
    size(db.collection("master_vehicles")),
    safe(db.collection("isoContractStats").get()),
    size(db.collection("tire_records").where("date", ">=", fy0)),
    safe(window.TkLessons ? TkLessons.load(db) : null),
    size(db.collection("isoNoteSeen").where("week", "==", wk))
  ]);
  N.tenken = tk ? "今月の日常点検 " + tk.daily + "件・不具合 " + tk.bad + "件" : "";
  if (live || log){ const ids = new Set(), inM = v => { const c = v.createdAt; const x = c && c.toMillis ? c.toMillis() : Date.parse(c) || 0; return x >= ms0.getTime(); };
    (live ? live.docs : []).forEach(d => { if (inM(d.data())) ids.add(d.id); }); (log ? log.docs : []).forEach(d => ids.add(d.id));
    N.denwa = "今月の依頼 " + ids.size + "件"; } else N.denwa = "";
  N.kikai = mac ? "今月の機械作業 " + mac.docs.map(d => d.data()).filter(v => { const s = String(v.date || ""), e = String(v.endDate || v.date || ""); return s.slice(0, 7) <= ym && e.slice(0, 7) >= ym; }).length + "件" : "";
  N.gyomu = [kyo != null ? "許可 " + kyo + "件" : "", qua != null ? "資格 " + qua + "件" : ""].filter(Boolean).join("・");
  const cl = cst ? cst.docs.map(d => d.data()).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0] : null;
  N.master = [emp != null ? "従業員 " + emp + "人" : "", veh != null ? "車両 " + veh + "台" : "", cl ? "契約 " + (cl.contracts || 0) + "件" : ""].filter(Boolean).join("・");
  N.tire = tire != null ? "今年度の記録 " + tire + "件" : "";
  N.truck = les && les.lessons ? "社員研修 " + les.lessons.length + "本" : "";
  N.soto = "シートの新しい情報を、毎朝自動で拾う";
  N.seen = seen; N.note = seen != null ? "今週のひとこと：" + seen + "人に伝わった" : "";
  N.tenkenDaily = tk ? tk.daily : null;
  try { localStorage.setItem(ck, JSON.stringify(N)); } catch(e){}
  return N;
}
function css(){ if (document.getElementById("tsgCss")) return; const s = document.createElement("style"); s.id = "tsgCss"; s.textContent = CSS; document.head.appendChild(s); }
async function render(el, db, opt){
  opt = opt || {}; css(); if (!el) return; el.classList.add("tsg");
  el.innerHTML = html(null, opt.show);
  try { const N = await count(db); el.innerHTML = html(N, opt.show); return N; } catch(e){ console.error(e); }
}
window.TSG = { render, count, IN, OUT };
})();
