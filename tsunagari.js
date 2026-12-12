/* 版 12/12-17：アプリのつながり（会社のいまと同じ紺の地に白）（最初の図の形に戻した）（ISO管理の tsunagari.html と、環境への取り組み show.html の入口で同じものを使う）
   TSG.render(要素, db, { show:true })  … show:true は見せる側。ISO管理の中の画面へは飛ばず、機械作業の件数は出さない(まだ紹介に出せる段階ではないため)
   件数は1日1回だけ数えて、この端末に覚える(localStorage tsunagariN_日付) */
(function(){
const G = "https://rie4649.github.io/";
const CSS = `
.tsg .grid { display:grid; grid-template-columns:minmax(0,1fr) 34px minmax(0,1fr) 34px minmax(0,0.9fr); column-gap:0; row-gap:8px; align-items:stretch; }
.tsg .hd { font-size:15px; font-weight:900; color:#1e3a5f; text-align:center; padding-bottom:2px; }
.tsg .box { border-radius:12px; padding:8px 10px; border:1.5px solid; display:flex; flex-direction:column; justify-content:center; text-align:center; min-height:58px; }
.tsg .box.ck { cursor:pointer; } .tsg .box.ck:hover { filter:brightness(1.15); }
.tsg .box b { font-size:15px; line-height:1.3; } .tsg .box small { font-size:12px; opacity:.85; margin-top:1px; line-height:1.35; }
.tsg .app { background:#1e3a5f; border:2px solid #1e3a5f; color:#fff; }
.tsg .iso { background:#fff; border:2px solid #1e3a5f; color:#1e3a5f; }
.tsg .out { background:#1e3a5f; border:2px solid #1e3a5f; color:#fff; }
.tsg .gray { background:#f1f5f9; border-color:#94a3b8; color:#334155; }
.tsg .arw { display:flex; align-items:center; justify-content:center; font-size:20px; color:#1e3a5f; font-weight:800; }
.tsg .num { display:inline-block; margin:4px auto 0; font-size:12px; font-weight:800; background:#fff; border-radius:999px; padding:1px 9px; color:#1e3a5f; background:#fff; border:none; }
.tsg .num.wait { color:#fff; background:#94a3b8; font-weight:600; }
.tsg .isoCol { background:#dbe4f0; border:2px solid #1e3a5f; border-radius:18px; }
.tsg .outCol { display:flex; flex-direction:column; justify-content:space-around; gap:8px; }
.tsg .hub { background:#fff; color:#1e3a5f; border:3px solid #f2c94c; }
.tsg .note { font-size:12.5px; color:#64748b; margin:10px 0 0; line-height:1.6; }
@media (max-width:700px){ .tsg .grid { grid-template-columns:minmax(0,1fr) 18px minmax(0,1fr) 18px minmax(0,0.9fr); } .tsg .box b { font-size:12.5px; } .tsg .box small { font-size:10.5px; } .tsg .num { font-size:10.5px; padding:1px 5px; } .tsg .hd { font-size:12px; } }`;
/* 受け取るもの：[キー, アプリ名, アプリでやること, アプリのURL, ⇄か, ISOで受け取るもの, その説明, ISOの画面] */
const IN = [
  ["tenken", "点検ラクラク", "毎朝の車両点検・不具合報告", G+"tenken-rakuraku/", 1, "点検の記録・油もれと飛散の見張り・ひとこと周知", "点検の実績・車両の不具合と修理", "show.html#tenkenNum"],
  ["cal", "関根カレンダー", "回収の予定と「行けた」", G+"denwa-irai/calendar.html", 0, "回収の件数・1回あたりの軽油", "収集運搬の実績と軽油の効き目", "show.html#dash"],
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
  const ck = u => u ? ' ck" onclick="tsgGo(\''+u+'\')"' : '"';
  const n = IN.length, r = i => 'grid-row:'+(i + 2)+';';
  let h = '<div class="grid">'+
    '<div class="hd" style="grid-column:1;grid-row:1;">現場のアプリ（動線）</div><div class="hd" style="grid-column:3;grid-row:1;">ISO管理（形にする）</div><div class="hd" style="grid-column:5;grid-row:1;">伝える</div>'+
    '<div class="isoCol" style="grid-column:3;grid-row:2 / '+(n + 4)+';margin:-6px -6px 0;"></div>';
  IN.forEach(([k, a, ad, au, both, i, idesc, iu], j) => {
    h += '<div class="box app'+ck(au)+' style="grid-column:1;'+r(j)+'"><b>'+esc(a)+'</b><small>'+esc(ad)+'</small>'+num(k)+'</div>'+
      '<div class="arw" style="grid-column:2;'+r(j)+'">'+(both ? '⇄' : '→')+'</div>'+
      '<div class="box iso'+ck(show ? "" : iu)+' style="grid-column:3;'+r(j)+'position:relative;"><b>'+esc(i)+'</b></div>';
  });
  h += '<div class="box hub'+ck(show ? "" : "show.html#isoMap")+' style="grid-column:3;grid-row:'+(n + 2)+';position:relative;"><b>規格マップ・やること</b><small>集まった記録で、自動で判定</small></div>';
  if (!show) h += '<div class="box gray ck" onclick="tsgGo(\''+G+'hikitorisaki-kanri/\')" style="grid-column:1;grid-row:'+(n + 2)+';"><b>開くだけのアプリ</b><small>引取先管理・社内掲示板</small></div>';
  h += '<div class="arw" style="grid-column:4;grid-row:2 / '+(n + 3)+';">→</div>'+
    '<div class="outCol" style="grid-column:5;grid-row:2 / '+(n + 3)+';">'+
    OUT.map(([who, when, items], j) => { const u = items[0][1], go = (show && !/^https?:/.test(u)) ? "" : u;
      return '<div class="box out'+ck(go)+'><b>'+esc(who)+'</b><small>'+esc(items.slice(0, 3).map(x => x[0]).join("・"))+'</small>'+(j === 0 && N.note ? '<span class="num">'+esc(N.note)+'</span>' : '')+'</div>'; }).join("")+
    '</div></div>'+
    '<p class="note">点検ラクラクだけは両方向です（記録を受け取り、「確認しました・ひとこと問題・今週のひとこと」を出す）。'+(show ? '' : '箱を押すと、そのアプリや画面が開きます。')+'</p>';
  return h;
}
async function count(db){
  const t = new Date(), day = t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate()), ck = "tsunagariN4_" + day;   // 版 12/12-19：関根カレンダーを足したので覚えの名前を変えた
  try { const c = localStorage.getItem(ck); if (c) return JSON.parse(c); } catch(e){}
  const N = {}, y = t.getFullYear(), m = t.getMonth() + 1, ms0 = new Date(y, m - 1, 1), ym = y+"-"+pad(m), fy0 = (m >= 8 ? y : y - 1) + "-08-01";
  const safe = p => Promise.resolve(p).catch(e => { console.warn(e); return null; });
  const size = (q, f) => safe(q.get()).then(s => s ? (f ? s.docs.filter(d => f(d.data())).length : s.size) : null);
  const wk = (() => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()); })();
  const [tk, live, log, mac, kyo, qua, emp, veh, cst, tire, les, seen, evs] = await Promise.all([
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
    size(db.collection("isoNoteSeen").where("week", "==", wk)),
    safe(db.collection("calendarEvents").get())
  ]);
  if (evs){ let n = 0; evs.docs.forEach(d => { const e = d.data(); if ((e.kind || "regular") === "regular") (e.doneDates || []).forEach(x => { if (String(x).slice(0, 7) === ym) n++; }); }); N.cal = "今月の回収 " + n + "件"; N.calN = n;
    const pm = new Date(y, m - 2, 1), pym = pm.getFullYear()+"-"+pad(pm.getMonth()+1); let np = 0; evs.docs.forEach(d => { const e = d.data(); if ((e.kind || "regular") === "regular") (e.doneDates || []).forEach(x => { if (String(x).slice(0, 7) === pym) np++; }); }); N.calPrev = np; }   // 版 12/12-25：先月の回収(入口で使う) else N.cal = "";
  N.tenken = tk ? "今月の日常点検 " + tk.daily + "件・油もれ飛散の否 " + (tk.envBad || 0) + "件" : "";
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
