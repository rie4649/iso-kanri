/* 版 12/30-1：自動で読ませるのは、ページを開いてからひと回り目だけ。スタックとつないでいるときは札の間を12秒に（ISO連絡帳 12/29）
   版 12/30-2：「▶ 流れを見る」を押すと、スタックが札の説明を読む。
   版 12/29-1：スタックの合図 hl の zu（main・radar・tenken・master）で、その図の中だけ探す。合図で光らせたら sec 秒は自動の動きを止める（連絡帳 12/22）
   版 12/24-1：図の動きをゆっくりに・マスタ管理の図をほかと同じ動きに・スタックが光った札を読む */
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
.tsg .pill { display:inline-block; margin:4px auto 0; font-size:11.5px; font-weight:800; border-radius:999px; padding:0 9px; background:#fff; color:#1e3a5f; }
.tsg .out.dg { background:#b91c1c; border-color:#b91c1c; } .tsg .out.dg .pill { color:#b91c1c; }
.tsg .brain { display:inline-block; margin-top:3px; font-size:11.5px; font-weight:800; background:#1e3a5f; color:#fff; border-radius:999px; padding:1px 10px; }
.tsg h3.sub { font-size:17px; color:#1e3a5f; margin:26px 0 4px; } .tsg .lead { font-size:13px; color:#64748b; margin:0 0 10px; }
.tsg .stkw svg { width:100%; height:auto; display:block; }
.tsg .stkw .hd1 { font-size:20px; font-weight:900; fill:#1e3a5f; letter-spacing:.06em; } .tsg .stkw .hd2 { font-size:13px; fill:#64748b; }
.tsg .stkw .sl { fill:none; stroke:#9fb3cc; stroke-width:1.4; transition:stroke .2s, stroke-width .2s; } .tsg .stkw .sl.o { stroke:#1e3a5f; stroke-width:1.6; }
.tsg .stkw .sl.on { stroke:#ea580c; stroke-width:3; }
.tsg .stkw .sc { cursor:pointer; } .tsg .stkw .sc rect { fill:#1e3a5f; transition:fill .2s; } .tsg .stkw .sc rect.ext { fill:#fff; stroke:#1e3a5f; stroke-width:1.6; }
.tsg .stkw .sc text { font-size:15px; font-weight:700; fill:#fff; } .tsg .stkw .sc rect.ext + text { fill:#1e3a5f; }
.tsg .stkw .sc:hover rect, .tsg .stkw .sc.on rect { fill:#ea580c; stroke:#ea580c; } .tsg .stkw .sc.on rect.ext + text, .tsg .stkw .sc:hover rect.ext + text { fill:#fff; }
.tsg .stkw .so .t1 { font-size:16px; } .tsg .stkw .so .t2 { font-size:12.5px; font-weight:500; fill:#cbd5e1; } .tsg .stkw .so.dg rect { fill:#b91c1c; } .tsg .stkw .so.dg .t2 { fill:#fecaca; }
.tsg .stkw .brn { font-size:15px; font-weight:800; fill:#fde68a; letter-spacing:.04em; } .tsg .stkw .cap { font-size:14px; fill:#475569; }
.tsg .stkw .glow { opacity:.0; } .tsg .stkw.live .glow { animation:stkGlow 3s ease-in-out infinite; }
@keyframes stkGlow { 0%,100% { opacity:.25; } 50% { opacity:1; } }
.tsg .stkw .sf { fill:none; stroke:#f59e0b; stroke-width:4; stroke-linecap:round; stroke-dasharray:0.1 160; animation:stkFlow 2.6s linear infinite; pointer-events:none; }
@keyframes stkFlow { to { stroke-dashoffset:-320; } }
@media (prefers-reduced-motion: reduce){ .tsg .stkw .sf, .tsg .stkw.live .glow { animation:none; } }
.tsg .stkd { margin-top:8px; background:#fff; border:1.5px solid #dbe3ee; border-left:4px solid #ea580c; border-radius:0; padding:10px 14px; font-size:14px; color:#334155; line-height:1.7; }
.tsg .note { font-size:12.5px; color:#64748b; margin:10px 0 0; line-height:1.6; }
@media (max-width:700px){ .tsg .grid { grid-template-columns:minmax(0,1fr) 18px minmax(0,1fr) 18px minmax(0,0.9fr); } .tsg .box b { font-size:12.5px; } .tsg .box small { font-size:10.5px; } .tsg .num { font-size:10.5px; padding:1px 5px; } .tsg .hd { font-size:12px; } }`;
/* 受け取るもの：[キー, アプリ名, アプリでやること, アプリのURL, ⇄か, ISOで受け取るもの, その説明, ISOの画面] */
const IN = [
  ["tenken", "点検ラクラク", "毎朝の車両点検・不具合報告", G+"tenken-rakuraku/", 1, "点検の記録・油もれと飛散の見張り・ひとこと周知", "点検の実績・車両の不具合と修理", "show.html#tenkenNum"],
  ["cal", "関根カレンダー", "回収の予定と「行けた」", G+"denwa-irai/calendar.html", 0, "回収の件数・1回あたりの軽油", "収集運搬の実績と軽油の効き目", "show.html#dash"],
  ["denwa", "電話依頼", "お客さまの依頼", G+"denwa-irai/", 0, "苦情・顧客対応", "苦情の候補を見つけて1回で記録", "custlog.html"],
  ["kikai", "機械作業", "現場での機械作業の予定", G+"kikai-sagyo/", 0, "今週のひとこと（機械作業の注意）", "機械作業のある週に、重機の注意を出す", "shuchi.html"],
  ["gyomu", "業務管理", "許可証・車両台帳・資格", G+"sharyo-daicho/", 0, "許可の期限・力量", "許可一覧・資格の一覧", "kyoka.html"],
  ["master", "共通マスタ管理", "従業員・車両・契約・就業カレンダー", G+"sekine-master/renkei.html", 0, "従業員・車両・委託先", "名前・契約の数・休みの日", "plan.html#vendors"],
  ["tire", "タイヤ管理", "履き替え・交換", G+"sekine-tire/", 0, "車両の管理の記録", "環境への取り組みに件数が出る", "show.html#tenkenNum"],
  ["truck", "トラック管理", "社員研修・置き場・社内案内", G+"truck-kanri/", 0, "教育訓練の資料", "研修の中身をそのまま印刷", "kit.html"],
  ["mani", "マニフェスト台帳", "紙・電子のマニフェスト", "", 0, "収集運搬・処分の実績", "実績報告・委託先の確かめ", "reports.html"],   /* 版 12/17-3：スタックの図とまとめた */
  ["tanka", "単価管理", "処分先・取引先の単価", G+"tanka-kanri/", 0, "処分先の単価", "委託先の確かめ・スタックの答え", "survey.html"],
  ["photo", "スマホの写真", "書類・金属・現場", "photo-ai.html", 0, "写真AIの下書き", "書類を読む・金属の候補・パトロールの気づき", "photo-ai.html"],
  ["soto", "関根レーダー", "国・県・警察・天気", "radar.html", 0, "法令・警察・天気の知らせ", "毎朝見張って、管理・発信・実施へ", "radar.html"]
];
/* 版 12/14-1：札の2行目（何が来るか）を短く */
const IN_SUB = { soto:"国・県・警察・天気", mani:"紙・電子", tanka:"処分先・取引先の単価", photo:"書類・金属・現場", tenken:"毎朝の車両点検", cal:"回収の予定と実績", denwa:"お客さまの依頼・苦情", kikai:"機械作業の予定", gyomu:"許可証・資格の期限", master:"社員・車両・契約", tire:"タイヤ交換の記録", truck:"研修・社内案内", sotoX:"法令の改正・意見募集" };
/* 版 12/14-3：インプットが、どのアウトプットにつながるか(OUT の番号) */
const IN_TO = { tenken:[0, 1, 2, 5], cal:[1, 2, 5], denwa:[3, 1], kikai:[0], gyomu:[4, 2, 5], master:[3, 4], tire:[2], truck:[0, 6], mani:[4, 1], tanka:[1, 5], photo:[0, 7], soto:[0, 4, 7] };
/* 伝える相手：[相手, いつ, [[名前, 開く先], …]] */
const OUT = [
  ["現場のみんなへ", "毎日・毎週", [["関根レーダーの知らせ","shuchi.html"],["確認しました（手順書）","index.html#sec=manual"],["ひとこと問題","quiz.html"],["自覚教育","jikaku.html"],["新入社員研修","newhire.html"],["関根カレンダーにISOの予定",G+"denwa-irai/calendar.html"]]],
  ["社長・会社へ", "毎月・年1回", [["見直しの会議の資料","plan.html#review"],["年間サマリー","summary.html"],["軽油の分析報告書","dieselreport.html"],["毎月の記録の年間まとめ","trends.html"]]],
  ["視察・監査の人へ", "いつでも", [["環境への取り組み","show.html"],["規格マップ","show.html#isoMap"],["審査モード","show.html#shinsa"]]],
  ["お客さま・取引先へ", "聞かれたとき", [["委託先調査票の回答","survey.html"],["苦情への回答と記録","custlog.html"]]],
  ["行政へ", "期限のたびに", [["届出・報告の期限","reports.html"],["許可一覧","kyoka.html"],["法令の順守評価","horei.html"]]],
  ["司令室へ", "毎月・見せるとき", [["月の任務報告","tsuki.html"],["見る側の連動","live.html"]]],
  ["次の担当者へ", "引き継ぐとき", [["ISOの引き継ぎ手帳","handover.html"],["直した履歴","history.html"]]],
  ["スタック本体へ", "毎朝・聞かれたとき", [["本日の要注意・声で答える","radar.html"]]]   /* 版 12/17-3 */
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
  if (!show) h += '<div class="box gray ck" onclick="tsgGo(\''+G+'hikitorisaki-kanri/\')" style="grid-column:1;grid-row:'+(n + 2)+';"><b>開くだけのアプリ</b><small>引取先管理</small></div>';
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
  N.soto = "国・県・警察の知らせを、毎朝自動で見張る";
  N.seen = seen; N.note = seen != null ? "関根レーダーの知らせ：" + seen + "人に伝わった" : "";
  N.tenkenDaily = tk ? tk.daily : null;
  try { localStorage.setItem(ck, JSON.stringify(N)); } catch(e){}
  return N;
}
function css(){ if (document.getElementById("tsgCss")) return; const s = document.createElement("style"); s.id = "tsgCss"; s.textContent = CSS; document.head.appendChild(s); }
async function render(el, db, opt){
  opt = opt || {}; css(); radCss(); if (!el) return; el.classList.add("tsg");
  const draw = N => { const o = mainOpt(N, opt.show); o.zu = "main"; el.innerHTML = radial(o); radialBind(el, o);
    attachFinale(el, o, ["関根商店のアプリが、ぜんぶつながりました", "インプット " + o.ins.length + "つ　→　アウトプット " + o.outs.length + "つ", "すべて証拠つきで残っています"]); };   /* 版 12/17-3：最後にいっせいに光る */   /* 版 12/14-8：下の説明の表はやめた(説明は図の中に出る) */   /* 版 12/14-1：下に読み方と一覧 */   /* 版 12/13-9：まん中にISO管理の放射の図 */
  draw(null);
  try { const N = await count(db); draw(N); return N; } catch(e){ console.error(e); }
}
/* 版 12/13-7：スタックとアプリのつながり（スタックプロジェクトの図を、上の図と同じ形に）。読むだけ・件数は数えない(読み込みなし) */
const STK_IN = [
  ["ISO管理", "予定・台帳・手順書", "朝のコピー", "期限の先回り・監査の答え"],
  ["環境への取り組み", "ISO管理の見せる画面", "その時に読む", "案内・カードを光らせる"],
  ["トラック管理", "車両・車検・社内案内", "朝のコピー", "車検の期限と予約・会社案内"],
  ["業務管理", "許可証・資格", "朝のコピー", "許可・資格の期限"],
  ["マスター管理", "取引先・契約・社員", "朝のコピー", "会社カード・社員の休み"],
  ["電話依頼・配車", "お客さまの依頼", "朝のコピー", "今日の引き取り"],
  ["機械作業", "作業の予定", "朝のコピー", "今日・今週の作業"],
  ["点検ラクラク", "毎日の車両点検", "その日の分", "その日の点検"],
  ["マニフェスト台帳", "紙・電子", "その時に読む", "遅れ・取引先の動き"],
  ["単価管理", "処分先の単価", "朝のコピー", "処分単価をさがす"],
  ["スマホの写真", "書類・金属・現場", "撮ったとき", "書類を読む・金属の候補・パトロールの気づき（写真は残さない）"],   /* 版 12/14-5：写真をAIに見てもらう */
  ["国・県の公開情報", "天気・法令・行政処分", "平日に集める", "天気・法令・業界ニュース"]
];
const STK_TO = [[0, 1, 2, 3], [3, 0], [1, 2, 0], [2, 1], [1, 4], [1, 0], [1, 0], [1, 2], [2, 4], [1, 0], [6], [5, 1, 0]];   /* 版 12/14-3：STK_IN の順に、届け先(STK_OUT の番号) */
const STK_OUT = [
  ["スタック本体", "声で答える", "声・顔・光", ""],
  ["司令室", "パソコン・スマホ", "答え・表・地図", ""],
  ["本日の要注意", "平日の朝に一覧", "期限・遅れ", "dg"],
  ["環境への取り組み", "タブレット", "案内・光らせる", ""],
  ["月の任務報告", "先月の取引先の動き", "ISO管理に保存", ""],
  ["スプレッドシート", "記録を貯める", "業界情報・月の報告", ""],
  ["写真AIの下書き", "ISO管理の写真の画面に返す", "書類・金属・気づき", ""],   /* 版 12/14-5 */
];
const STK_IMG = "data:image/webp;base64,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";
/* 版 12/13-9：2つの図を、まん中を主役にした「黒い地の放射の図」にそろえた(アプリのつながり＝ISO管理、スタックとのつながり＝スタックの頭脳)
   札を押すと、その線が光り、まん中の下にくわしい中身が出る。もう一度押すと、そのアプリ・画面が開く(見せる側では開かない) */
const wrapT = (t, n) => { const out = []; let cur = ""; String(t || "").split(/(?<=[・、。／])/).forEach(w => { if ((cur + w).length > n && cur){ out.push(cur); cur = w; } else cur += w; }); if (cur) out.push(cur); return out.slice(0, 3); };
let RAD_N = 0;
function radial(o){
  const id = "rd" + (++RAD_N), W = 1000, nI = o.ins.length, nO = o.outs.length, top = 96, sp = o.ins.some(x => x.sub) ? 60 : 52, H = Math.max(620, top + nI * sp + 40, top + nO * 60 + 110), cx = 500, cy = top + (H - top - 120) / 2 + 20, R = o.R || 118;
  const iy = i => top + 10 + i * ((H - top - 60) / Math.max(1, nI - 1)), oy = i => top + 30 + i * ((H - top - 110) / Math.max(1, nO - 1));
  let g = '';
  o.ins.forEach((x, i) => { const y = iy(i), d = 'M232 '+y+' C330 '+y+' 350 '+cy+' '+(cx - R - 4)+' '+cy;
    g += '<path class="rl" pathLength="1000" data-k="i'+i+'" d="'+d+'"/>' + (o.live ? '<path class="rf" style="animation-delay:'+(i * .23).toFixed(2)+'s" d="'+d+'"/>' : '');
    if (x.back){ const b = 'M'+(cx - R - 2)+' '+(cy + 22)+' C'+(cx - R - 90)+' '+(cy + 40)+' 360 '+(y + 40)+' 238 '+(y + 12);   /* 版 12/14-1：ISO管理から返る線（両方向） */
      g += '<path class="rb" pathLength="1000" data-k="i'+i+'" d="'+b+'" marker-end="url(#'+id+'B)"/>' + (o.live ? '<path class="rf rfb" style="animation-delay:.6s" d="'+b+'"/>' : ''); } });
  o.outs.forEach((x, i) => { const y = oy(i), d = 'M'+(cx + R + 4)+' '+cy+' C'+(cx + R + 80)+' '+cy+' '+(W - 330)+' '+y+' '+(W - 240)+' '+y;
    g += '<path class="rl o" pathLength="1000" data-k="o'+i+'" d="'+d+'" marker-end="url(#'+id+'A)"/>' + (o.live ? '<path class="rf" style="animation-delay:'+(1.2 + i * .27).toFixed(2)+'s" d="'+d+'"/>' : ''); });
  g += '<g class="fls"></g>';   /* 版 12/14-1：押したときに流れる光 */
  o.ins.forEach((x, i) => { const y = iy(i);
    const hh = x.sub ? 23 : 18;
    g += '<g class="rc'+(x.ext ? " ext" : "")+(x.back ? " bk" : "")+'" data-k="i'+i+'"><rect x="20" y="'+(y - hh)+'" width="212" height="'+(hh * 2)+'" rx="'+hh+'"/><circle cx="40" cy="'+y+'" r="3.5" class="dot"/>'+
      (x.sub ? '<text x="132" y="'+(y - 3)+'" text-anchor="middle">'+esc(x.label)+'</text><text x="132" y="'+(y + 14)+'" text-anchor="middle" class="is">'+esc(x.sub)+'</text>' : '<text x="132" y="'+(y + 5)+'" text-anchor="middle">'+esc(x.label)+'</text>')+
      (x.num ? '<g class="nbd"><rect x="'+(232 - 8 - x.num.length * 9)+'" y="'+(y - 33)+'" width="'+(x.num.length * 9 + 14)+'" height="20" rx="10"/><text x="'+(232 - 1 - x.num.length * 4.5)+'" y="'+(y - 19)+'" text-anchor="middle">'+esc(x.num)+'</text></g>' : '')+
      (x.back ? '<text x="214" y="'+(y + 5)+'" text-anchor="middle" class="bkm">⇄</text>' : '')+'</g>'; });
  o.outs.forEach((x, i) => { const y = oy(i);
    g += '<g class="rc ro'+(x.cls ? " " + x.cls : "")+'" data-k="o'+i+'"><rect x="'+(W - 232)+'" y="'+(y - 28)+'" width="212" height="56" rx="12"/><text x="'+(W - 126)+'" y="'+(y - 4)+'" text-anchor="middle" class="t1">'+esc(x.label)+'</text><text x="'+(W - 126)+'" y="'+(y + 16)+'" text-anchor="middle" class="t2">'+esc(x.sub || "")+'</text></g>'; });
  const c = o.center, cap = o.caption || [];
  const core = c.img
    ? '<clipPath id="'+id+'C"><circle cx="'+cx+'" cy="'+cy+'" r="'+(R - 18)+'"/></clipPath><circle cx="'+cx+'" cy="'+cy+'" r="'+(R - 18)+'" class="core"/><image href="'+c.img+'" x="'+(cx - 92)+'" y="'+(cy - 84)+'" width="184" height="184" clip-path="url(#'+id+'C)" preserveAspectRatio="xMidYMin meet"/>'
    : '<circle cx="'+cx+'" cy="'+cy+'" r="'+(R - 18)+'" class="core"/><text x="'+cx+'" y="'+(cy - 30)+'" text-anchor="middle" class="ck">'+esc(c.kicker || "")+'</text><text x="'+cx+'" y="'+(cy + 10)+'" text-anchor="middle" class="ct">'+esc(c.title)+'</text><text x="'+cx+'" y="'+(cy + 40)+'" text-anchor="middle" class="cs">'+esc(c.sub || "")+'</text>';
  return '<div class="rdw'+(o.live ? " live" : "")+'" id="'+id+'"><button class="tsgPlay" type="button">▶ 流れを見る</button><svg viewBox="0 0 '+W+' '+(H + 40)+'" role="img" aria-label="'+esc(o.aria || "")+'">'+
    '<defs><marker id="'+id+'A" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#93c5fd" stroke-width="1.6"/></marker><marker id="'+id+'B" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#34d399" stroke-width="1.8"/></marker>'+
    '<linearGradient id="'+id+'R" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#a78bfa"/></linearGradient>'+
    '<radialGradient id="'+id+'G"><stop offset="55%" stop-color="#3b82f6" stop-opacity=".35"/><stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/></radialGradient>'+
    '<pattern id="'+id+'P" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="rgba(255,255,255,.035)" stroke-width="1"/></pattern></defs>'+
    '<rect width="'+W+'" height="'+(H + 40)+'" fill="url(#'+id+'P)"/>'+
    '<text x="126" y="40" text-anchor="middle" class="h1">'+esc(o.heads[0][0])+'</text><text x="126" y="62" text-anchor="middle" class="h2">'+esc(o.heads[0][1])+'</text>'+
    '<text x="'+cx+'" y="40" text-anchor="middle" class="h1">'+esc(o.heads[1][0])+'</text><text x="'+cx+'" y="62" text-anchor="middle" class="h2">'+esc(o.heads[1][1])+'</text>'+
    '<text x="'+(W - 126)+'" y="40" text-anchor="middle" class="h1">'+esc(o.heads[2][0])+'</text><text x="'+(W - 126)+'" y="62" text-anchor="middle" class="h2">'+esc(o.heads[2][1])+'</text>'+
    g+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(R + 34)+'" fill="url(#'+id+'G)" class="glow"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="#0b1220" stroke="url(#'+id+'R)" stroke-width="3" class="ring"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(R + 12)+'" fill="none" stroke="rgba(147,197,253,.25)" stroke-width="1" stroke-dasharray="2 6" class="orbit" style="transform-origin:'+cx+'px '+cy+'px"/>'+
    core+'<g class="pls"></g>'+   /* 版 12/14-3：まん中が丸く光る */
    (c.pill ? '<g><rect x="'+(cx - 100)+'" y="'+(cy - R - 20)+'" width="200" height="36" rx="18" class="pl"/><text x="'+cx+'" y="'+(cy - R + 3)+'" text-anchor="middle" class="plt">'+esc(c.pill)+'</text></g>' : '')+
    '<g class="cap" data-def="1">'+[0, 1, 2].map(k => '<text x="'+cx+'" y="'+(cy + R + 38 + k * 24)+'" text-anchor="middle" class="'+(k === 0 ? "c1" : "c2")+'">'+esc(cap[k] || "")+'</text>').join("")+
    '<text x="'+cx+'" y="'+(cy + R + 38 + 3 * 24 + 4)+'" text-anchor="middle" class="go" style="display:none">開く ▶</text></g>'+
    '</svg></div>';
}
/* 版 12/14-3：押すと「インプット → まん中が丸く光る → アウトプット」の順に光が流れる。▶流れを見る で順に自動で光る */
const TSG_D = [];
function radialBind(el, o){
  const w = el.querySelector(".rdw"); if (!w) return; let cur = "", T = [], play = null; const fls = w.querySelector(".fls"), pls = w.querySelector(".pls"), sv = w.querySelector("svg");
  const cap = w.querySelectorAll(".cap text"), gob = w.querySelector(".cap .go"), def = o.caption || [];
  const ring = sv.querySelector("circle.ring"), cx = ring ? ring.getAttribute("cx") : 500, cy = ring ? ring.getAttribute("cy") : 300, R = ring ? +ring.getAttribute("r") : 118;
  const setCap = (L, go) => { [0, 1, 2].forEach(k => cap[k].textContent = L[k] || ""); gob.style.display = go ? "" : "none"; gob.onclick = go ? () => tsgGo(go) : null; };
  const later = (f, ms) => T.push(setTimeout(f, ms));
  /* 版 12/14-9：光といっしょに「何が流れているか」の荷札が線の上を進む。届いた札には「届いた」が出る(いちばん上の層に描く) */
  const pks = document.createElementNS("http://www.w3.org/2000/svg", "g"); pks.setAttribute("class", "pks"); sv.appendChild(pks);
  const tag = (path, txt, delay, isOut) => { if (!path || !txt || !path.getTotalLength) return; const L = path.getTotalLength(), w2 = Math.min(220, txt.length * 13 + 22);
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "pkt" + (isOut ? " out" : ""));
    g.innerHTML = '<rect x="'+(-w2 / 2)+'" y="-13" width="'+w2+'" height="26" rx="13"/><text y="5" text-anchor="middle">'+esc(txt)+'</text>'; pks.appendChild(g);
    const t0 = performance.now() + delay * 1000, dur = isOut ? 900 : 800;
    const f = now => { if (!g.isConnected) return; const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, pt = path.getPointAtLength(L * e);
      g.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")"); g.style.opacity = p >= 1 ? 0 : 1;
      if (p < 1) requestAnimationFrame(f);   /* 版 12/15-1：アウトプットの「届いた」はやめた */ };
    requestAnimationFrame(f); };
  const flow = (e, d, back) => { const f = e.cloneNode(); f.setAttribute("class", "fl" + (back ? " flb" : "")); f.removeAttribute("marker-end"); f.removeAttribute("data-k"); f.style.animationDelay = d + "s"; fls.appendChild(f); };
  const lit = (k, d) => w.querySelectorAll('[data-k="'+k+'"]').forEach(e => { e.classList.remove("dim"); e.classList.add("on");
    if (e.tagName === "path") flow(e, e.classList.contains("rb") ? d + 1.1 : d, e.classList.contains("rb")); });
  const reset = () => { T.forEach(clearTimeout); T = []; cur = ""; w.querySelectorAll(".on,.dim").forEach(z => z.classList.remove("on", "dim")); fls.innerHTML = ""; if (pls) pls.innerHTML = ""; try { pks.innerHTML = ""; } catch(e){} w.classList.remove("act"); };
  const pulse = () => { if (!pls) return; pls.innerHTML = [0, .35].map(d => '<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" class="pl1" style="animation-delay:'+d+'s;transform-origin:'+cx+'px '+cy+'px"/>').join(""); w.classList.add("hit"); later(() => w.classList.remove("hit"), 1300); };
  function select(k, auto){
    const isI = k[0] === "i", n = +k.slice(1), x = (isI ? o.ins : o.outs)[n]; if (!x) return;
    reset(); cur = k; w.classList.add("act");
    w.querySelectorAll(".rc,.rl,.rb").forEach(e => e.classList.add("dim"));
    const ii = isI ? [n] : o.ins.map((y, i) => (y.to || []).includes(n) ? i : -1).filter(i => i >= 0);
    const oo = isI ? (x.to || []) : [n];
    ii.forEach(i => { lit("i" + i, 0); tag(w.querySelector('path.rl[data-k="i'+i+'"]'), o.ins[i].pkt || "", 0, 0); });
    if (oo.length || ii.length) later(pulse, 750);
    oo.forEach((j, m) => later(() => { lit("o" + j, 0); tag(w.querySelector('path.rl[data-k="o'+j+'"]'), o.outs[j].got || "", 0, 1); }, 1050 + m * 120));
    const names = L => L.map(j => o.outs[j].label.replace(/へ$/, "").replace(/（.*?）/, "")).join("・"), from = ii.map(i => o.ins[i].label).join("・");
    if (isI) setCap([x.label + (oo.length ? "　→　" + (o.shortCap && oo.length > 2 ? oo.length + "つの届け先" : names(oo)) : "")].concat(x.detail || []), o.live || auto ? "" : x.go);
    else setCap([(from ? from + "　→　" : "") + x.label].concat(x.detail || []), o.live || auto ? "" : x.go);
  }
  /* 版 12/14-8：画面に見えている間は、自動で1つずつ光が進む。人が札を押したら止まり、20秒さわらなければまた動き出す */
  let lastUser = 0, seen = false, idleT = null;
  const stopPlay = () => { if (play){ clearInterval(play); play = null; } btn.textContent = "▶ 流れを見る"; btn.classList.remove("on"); };
  const autoGo = () => { if (o.noAuto) return; if (TSG_D.some(d => d.w === w && Date.now() < (d.hold || 0))){ idleT = setTimeout(autoGo, 2000); return; } if (!play && seen && document.body.contains(w) && Date.now() - lastUser > 19000 && !document.hidden) btn.click(); };
  const touched = () => { lastUser = Date.now(); clearTimeout(idleT); idleT = setTimeout(autoGo, 20000); };
  try { const io = new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; if (seen) setTimeout(autoGo, 700); else if (play){ stopPlay(); reset(); setCap(def, ""); } }), { threshold:.35 }); io.observe(w); } catch(e){}
  const btn = w.querySelector(".tsgPlay");
  let playTalk = false;
  btn.addEventListener("click", ev => { ev.stopPropagation();
    /* 版 12/30-2：自動で(だまって)流れているときに人が押したら、止めずに、スタックが読む流れに切りかえる */
    if (play && ev.isTrusted && !playTalk && localStorage.getItem("isoShowStack") === "1" && window.TSG_SAY){ clearInterval(play); play = null; }
    else if (play){ stopPlay(); reset(); setCap(def, ""); playTalk = false; if (ev.isTrusted) touched(); return; }
    const L = o.ins.map((y, i) => (y.to && y.to.length) ? i : -1).filter(i => i >= 0); let s = 0;
    /* 版 12/30-2：人が「▶ 流れを見る」を押したときは、光った札の説明をスタックが読む（つないでいるときだけ・ひと回りだけ。そのあとは光だけ）。
       スタックとつないでいるときは、札の間を12秒にする（読み終わる前に次へ行かないように） */
    if (ev.isTrusted) touched();
    const talk = playTalk = ev.isTrusted && (() => { try { return localStorage.getItem("isoShowStack") === "1" && !!window.TSG_SAY; } catch(e){ return false; } })();
    const step = () => { select("i" + L[s % L.length], true);
      if (talk && s < L.length) { try { window.TSG_SAY([...cap].filter(t => !t.classList.contains("go")).map(t => t.textContent).filter(Boolean).join("。")); } catch(e){} }
      s++; }; step(); play = setInterval(step, talk ? 12000 : 7000);   /* 版 12/24-1：ゆっくりに（4.2秒→7秒） */ btn.textContent = "■ 止める"; btn.classList.add("on"); });
  w.querySelectorAll(".rc").forEach(gg => gg.addEventListener("click", ev => { ev.stopPropagation();
    const k = gg.dataset.k, x = (k[0] === "i" ? o.ins : o.outs)[+k.slice(1)]; stopPlay(); touched();
    if (cur === k){ if (x.go && !o.live) tsgGo(x.go); return; }
    select(k);
    try { if (window.TSG_SAY) window.TSG_SAY([...cap].filter(t => !t.classList.contains("go")).map(t => t.textContent).filter(Boolean).join("。")); } catch(e){}
  }));
  sv.addEventListener("click", e => { if (e.target.closest(".go")) return; stopPlay(); reset(); setCap(def, ""); touched(); });
  TSG_D.push({ o, select:(k, a) => { stopPlay(); touched(); select(k, a); }, w, play:() => { if (!play) btn.click(); }, stop:() => { stopPlay(); reset(); setCap(def, ""); } });
}
/* スタックの合図(光らせる)：札の名前で探して光らせる。見つかれば true */
function tsgSelect(label, zu, sec){ label = String(label || "").trim(); if (!label) return false;
  for (const d of TSG_D.slice().reverse()){ if (!document.body.contains(d.w) || !d.w.getClientRects().length) continue;
    if (zu && d.o.zu !== zu) continue;   /* 版 12/29-1：zu があれば、その図の中だけ */   /* 見えている図だけ(新しいものから) */
    const f = (L, p) => L.findIndex(x => x.label === label) >= 0 ? p + L.findIndex(x => x.label === label) : (L.findIndex(x => x.label.includes(label) || label.includes(x.label)) >= 0 ? p + L.findIndex(x => x.label.includes(label) || label.includes(x.label)) : "");
    const k = f(d.o.ins, "i") || f(d.o.outs, "o"); if (k){ d.hold = Date.now() + Math.max(3, Number(sec) || 10) * 1000; d.w.scrollIntoView({ behavior:"smooth", block:"center" }); d.select(k, true); return true; } }
  return false; }
function tsgPlay(on){ const d = TSG_D.filter(x => document.body.contains(x.w) && x.w.getClientRects().length)[0]; if (d){ if (on === false) d.stop(); else d.play(); } }
/* スタックが話す順番：インプットごとに「何が、どこへ届くか」 */
function tsgStory(){
  const L = IN.map(r => { const to = (IN_TO[r[0]] || []).map(j => OUT[j][0].replace(/へ$/, "")); return { hl:r[1], say:r[1] + "で入れた" + r[2] + "が、ISO管理に集まり、" + r[5] + "になって、" + to.join("、") + "に届きます。" + (r[4] ? "ISO管理からは、確認しました、ひとこと問題、今週のひとことを返します。" : "") }; });
  return L; }
const RAD_CSS = `
.tsg .rdw { background:radial-gradient(ellipse at 50% 45%,rgba(59,130,246,.16),transparent 60%),#0b0f17; border-radius:18px; padding:6px 8px 4px; box-shadow:0 10px 30px rgba(2,6,23,.25); }
.tsg .rdw svg { width:100%; height:auto; display:block; }
.tsg .rdw .h1 { font-size:21px; font-weight:800; fill:#e2e8f0; letter-spacing:.12em; } .tsg .rdw .h2 { font-size:12.5px; fill:#64748b; letter-spacing:.08em; }
.tsg .rdw .rl { fill:none; stroke:rgba(147,197,253,.32); stroke-width:1.3; transition:stroke .2s, stroke-width .2s; } .tsg .rdw .rl.o { stroke:rgba(147,197,253,.6); }
.tsg .rdw .rl.on { stroke:#f59e0b; stroke-width:3; }
.tsg .rdw .rc { cursor:pointer; } .tsg .rdw .rc rect { fill:#14213a; stroke:rgba(147,197,253,.28); stroke-width:1; transition:fill .2s, stroke .2s; }
.tsg .rdw .rc text { font-size:15px; font-weight:700; fill:#e2e8f0; } .tsg .rdw .rc .dot { fill:#34d399; }
.tsg .rdw .rc.ext rect { fill:transparent; stroke:#94a3b8; stroke-dasharray:4 4; } .tsg .rdw .rc.ext .dot { fill:#94a3b8; }
.tsg .rdw .rc:hover rect { stroke:#93c5fd; } .tsg .rdw .rc.on rect { fill:#3a2408; stroke:#f59e0b; }
.tsg .rdw .ro rect { fill:#1b2b45; stroke:rgba(147,197,253,.35); } .tsg .rdw .ro .t1 { font-size:16px; } .tsg .rdw .ro .t2 { font-size:12.5px; font-weight:500; fill:#94a3b8; }
.tsg .rdw .ro.dg rect { fill:#7f1d1d; stroke:#ef4444; } .tsg .rdw .ro.dg .t2 { fill:#fecaca; }
.tsg .rdw .core { fill:#111c30; } .tsg .rdw .ck { font-size:13px; fill:#fde68a; letter-spacing:.4em; } .tsg .rdw .ct { font-size:30px; font-weight:800; fill:#fff; letter-spacing:.06em; } .tsg .rdw .cs { font-size:14px; fill:#94a3b8; }
.tsg .rdw .pl { fill:#0b1220; stroke:url(#none); stroke:#60a5fa; stroke-width:1.2; } .tsg .rdw .plt { font-size:14.5px; font-weight:800; fill:#fde68a; letter-spacing:.05em; }
.tsg .rdw .c1 { font-size:16px; font-weight:800; fill:#e2e8f0; } .tsg .rdw .c2 { font-size:13.5px; fill:#94a3b8; }
.tsg .rdw .go { font-size:14px; font-weight:800; fill:#f59e0b; cursor:pointer; }
.tsg .rdw .glow { opacity:.5; } .tsg .rdw.live .glow { animation:rdGlow 3.2s ease-in-out infinite; } .tsg .rdw.live .orbit { animation:rdSpin 40s linear infinite; }
@keyframes rdGlow { 0%,100% { opacity:.3; } 50% { opacity:1; } } @keyframes rdSpin { to { transform:rotate(360deg); } }
.tsg .rdw .rf { fill:none; stroke:#fbbf24; stroke-width:4; stroke-linecap:round; stroke-dasharray:0.1 170; animation:rdFlow 2.8s linear infinite; pointer-events:none; }
@keyframes rdFlow { to { stroke-dashoffset:-340; } }
@media (prefers-reduced-motion: reduce){ .tsg .rdw .rf, .tsg .rdw.live .glow, .tsg .rdw.live .orbit { animation:none; } }
.tsg h3.sub { font-size:17px; color:#1e3a5f; margin:26px 0 8px; }
/* 版 12/14-1：光を帯びる・押すと線が光って流れる */
.tsg .rdw .rc rect { filter:drop-shadow(0 0 4px rgba(96,165,250,.18)); } .tsg .rdw .rc.on rect { filter:drop-shadow(0 0 8px rgba(245,158,11,.85)); }
.tsg .rdw .rc { transition:opacity .3s; } .tsg .rdw .rc.dim { opacity:.3; } .tsg .rdw .rl.dim, .tsg .rdw .rb.dim { opacity:.15; }
.tsg .rdw .rl.on { stroke-dasharray:1000; animation:rdDraw .55s ease-out both; }
.tsg .rdw .ring { filter:drop-shadow(0 0 10px rgba(124,140,248,.6)); }
.tsg .rdw .glow { animation:rdGlow 3.4s ease-in-out infinite; } .tsg .rdw.act .glow { animation-duration:1.2s; }
.tsg .rdw .fl { fill:none; stroke:#fde68a; stroke-width:5; stroke-linecap:round; stroke-dasharray:70 1300; animation:rdFl 1.5s linear infinite; filter:drop-shadow(0 0 5px #f59e0b) drop-shadow(0 0 10px #f59e0b); pointer-events:none; }
.tsg .rdw .fl.flb { stroke:#a7f3d0; filter:drop-shadow(0 0 5px #10b981) drop-shadow(0 0 10px #10b981); }
@keyframes rdDraw { from { stroke-dashoffset:1000; } to { stroke-dashoffset:0; } }
@keyframes rdFl { from { stroke-dashoffset:70; } to { stroke-dashoffset:-1000; } }
.tsg .rdw { position:relative; }
.tsg .rdw .tsgPlay { position:absolute; bottom:12px; right:14px; z-index:2; border:1px solid rgba(147,197,253,.45); background:rgba(15,23,42,.8); color:#e2e8f0; font-size:13.5px; font-weight:800; border-radius:999px; padding:7px 14px; cursor:pointer; box-shadow:0 0 12px rgba(96,165,250,.35); font-family:inherit; }
.tsg .rdw .tsgPlay:hover { border-color:#fbbf24; } .tsg .rdw .tsgPlay.on { background:#3a2408; border-color:#f59e0b; color:#fde68a; }
.tsg .rdw .pkt rect { fill:#fde68a; stroke:#f59e0b; stroke-width:1.5; filter:drop-shadow(0 0 8px rgba(245,158,11,.8)); } .tsg .rdw .pkt text { font-size:13px; font-weight:800; fill:#3a2408; }
.tsg .rdw .pkt.out rect { fill:#dbeafe; stroke:#60a5fa; filter:drop-shadow(0 0 8px rgba(96,165,250,.8)); } .tsg .rdw .pkt.out text { fill:#1e3a8a; }
.tsg .rdw .gotb rect { fill:#10b981; filter:drop-shadow(0 0 8px rgba(16,185,129,.8)); } .tsg .rdw .gotb text { font-size:11.5px; font-weight:800; fill:#fff; } .tsg .rdw .gotb { animation:rdGot 1.6s ease-out forwards; }
@keyframes rdGot { 0% { opacity:0; } 15% { opacity:1; } 80% { opacity:1; } 100% { opacity:0; } }
.tsg .rdw .nbd rect { fill:#1e3a8a; stroke:#60a5fa; stroke-width:1; } .tsg .rdw .nbd text { font-size:11.5px; font-weight:800; fill:#fff; }
.tsg .rdw .pl1 { fill:none; stroke:#fde68a; stroke-width:4; opacity:0; animation:rdPulse 1.1s ease-out both; filter:drop-shadow(0 0 8px #f59e0b); pointer-events:none; }
.tsg .rdw.hit .ring { filter:drop-shadow(0 0 22px rgba(251,191,36,.95)); transition:filter .2s; } .tsg .rdw.hit .core { fill:#2a2410; transition:fill .2s; }
.tsg .rdw .rc.ro.on rect { animation:rdPop .45s ease-out; }
@keyframes rdPulse { 0% { opacity:.95; transform:scale(1); } 100% { opacity:0; transform:scale(1.45); } }
@keyframes rdPop { 0% { transform:scale(.96); } 60% { transform:scale(1.03); } 100% { transform:scale(1); } }
.tsg .rdw .rc.ro rect { transform-box:fill-box; transform-origin:center; }
@media (prefers-reduced-motion: reduce){ .tsg .rdw .fl, .tsg .rdw .glow, .tsg .rdw .rl.on, .tsg .rdw .pl1 { animation:none; } }
.tsg .rdw .rc .is { font-size:11.5px; font-weight:500; fill:#94a3b8; } .tsg .rdw .rc.on .is { fill:#fde68a; }
.tsg .rdw .rb { fill:none; stroke:#34d399; stroke-width:1.6; stroke-dasharray:5 4; opacity:.85; } .tsg .rdw .rb.on { stroke:#34d399; stroke-width:3; opacity:1; }
.tsg .rdw .rc.bk rect { stroke:#34d399; } .tsg .rdw .bkm { font-size:15px !important; fill:#34d399 !important; font-weight:800; }
.tsg .rdw .rfb { stroke:#34d399; }
.tsg .rdk { margin-top:10px; background:#fff; border:1px solid #dbe3ee; border-radius:14px; padding:14px 16px; color:#334155; }
.tsg .rdk .flow { display:grid; grid-template-columns:1fr auto 1fr auto 1fr; gap:8px; align-items:stretch; }
.tsg .rdk .st { background:#f1f5f9; border-radius:10px; padding:10px 12px; font-size:13.5px; line-height:1.6; } .tsg .rdk .st b { display:block; font-size:15px; color:#0f172a; margin-bottom:2px; }
.tsg .rdk .st i { font-style:normal; display:inline-block; width:22px; height:22px; border-radius:50%; background:#1e3a8a; color:#fff; text-align:center; line-height:22px; font-size:12.5px; font-weight:800; margin-right:6px; }
.tsg .rdk .ar { align-self:center; color:#94a3b8; font-size:20px; font-weight:800; }
.tsg .rdk .lg { display:flex; flex-wrap:wrap; gap:6px 18px; margin-top:10px; font-size:13px; color:#475569; } .tsg .rdk .lg span { white-space:nowrap; }
.tsg .rdk .lg .d { display:inline-block; width:9px; height:9px; border-radius:50%; background:#34d399; margin-right:5px; } .tsg .rdk .lg .x { display:inline-block; width:22px; height:12px; border:1.5px dashed #94a3b8; border-radius:8px; margin-right:5px; vertical-align:-1px; }
.tsg .rdk .lg .b { color:#059669; font-weight:800; margin-right:4px; }
.tsg .rdk table { width:100%; border-collapse:collapse; margin-top:12px; font-size:13.5px; } .tsg .rdk th { text-align:left; background:#f8fafc; color:#475569; font-weight:700; padding:7px 8px; border-bottom:1.5px solid #dbe3ee; font-size:12.5px; }
.tsg .rdk td { padding:7px 8px; border-bottom:1px solid #eef2f7; vertical-align:top; line-height:1.55; } .tsg .rdk td:first-child { font-weight:800; color:#0f172a; white-space:nowrap; } .tsg .rdk td small { color:#64748b; }
.tsg .rdk tr.bk td:first-child { color:#047857; }
.tsg .rdk h4 { margin:14px 0 0; font-size:14.5px; color:#1e3a5f; }
@media (max-width:700px){ .tsg .rdk .flow { grid-template-columns:1fr; } .tsg .rdk .ar { transform:rotate(90deg); justify-self:center; } .tsg .rdk table { font-size:12.5px; } .tsg .rdk td:first-child { white-space:normal; } }
`;
function radCss(){ if (document.getElementById("rdCss")) return; const st = document.createElement("style"); st.id = "rdCss"; st.textContent = RAD_CSS; document.head.appendChild(st); }
/* アプリのつながり(ISO管理がまん中) */
function mainOpt(N, show){
  N = N || {};
  const ins = IN.map(([k, a, ad, au, both, i, idesc, iu]) => ({ label:a, go:au, detail:[...wrapT("アプリ：" + ad + "　→　ISO管理：" + i, 26), (show && k === "kikai") ? "" : (N[k] || "")].filter(Boolean).slice(0, 2).concat((N[k] && !(show && k === "kikai")) ? [] : []) }));
  ins.forEach((x, j) => { const k = IN[j][0], L = wrapT("アプリ：" + IN[j][2] + "　→　" + IN[j][5], 26); x.detail = [L[0] || "", (N[k] && !(show && k === "kikai")) ? N[k] : (L[1] || "")]; x.sub = IN_SUB[k] || ""; x.back = !!IN[j][4]; x.ext = k === "soto";
    { const m = String(N[k] || "").match(/(\d[\d,]*)\s*(件|台|回|人|%|本)/); x.num = m ? m[1] + m[2] : ""; x.pkt = (IN_SUB[k] || IN[j][2]).split("・")[0] + (x.num ? " " + x.num : ""); }   /* 版 12/14-9：線を流れる荷札・札の数字 */ x.to = IN_TO[k] || []; if (show && !/^https?:/.test(x.go || "")) x.go = ""; });
  if (!show) ins.push({ label:"引取先管理", ext:true, go:G + "hikitorisaki-kanri/", sub:"ISO管理から開ける", to:[0, 3], detail:["ISO管理の画面から開けるアプリ", "記録はISO管理に集めない"] });
  const outs = OUT.map(([who, when, items], j) => ({ label:who, sub:when, got:items.slice(0, 2).map(x => x[0].replace(/（.*?）/, "")).join("・"), go:(show && !/^https?:/.test(items[0][1])) ? "" : items[0][1], detail:[...wrapT(items.map(x => x[0]).join("・"), 26), j === 0 && N.note ? N.note : ""].filter(Boolean).slice(0, 2) }));
  return { ins, outs, live:!!show, aria:"アプリのつながり",
    heads:[["インプット","会社のアプリと外の知らせ"],["ISO管理 × スタック","集めて、考えて、伝える"],["アウトプット","伝える相手・伝え方"]],
    center:{ img:STK_IMG, pill:"ISO管理 × スタック" }, R:124, noAuto:true, shortCap:true,   /* 版 12/17-3：ISO管理・スタックの図を1枚に。まん中はスタック */
    caption:["会社のアプリが、ISO管理に集まり、スタックが伝える", show ? "札を押すと、くわしく出ます" : "札を押すとくわしく、もう一度押すと開きます"] };
}
/* 版 12/14-1：図の下の「読み方」と「何をつないでいるか」 */
function keyMain(show){
  return '<div class="rdk">'+
    '<div class="flow"><div class="st"><b><i>1</i>インプット</b>現場の人が、ふだんの仕事のアプリに毎日入れる</div><div class="ar">→</div>'+
    '<div class="st"><b><i>2</i>ISO管理</b>入れた記録が自動で集まり、規格に合っているかを判定する</div><div class="ar">→</div>'+
    '<div class="st"><b><i>3</i>アウトプット</b>相手ごとに、必要な形にして伝える</div></div>'+
    '<div class="lg"><span><i class="d"></i>記録が届くアプリ</span><span><i class="x"></i>点線＝ISO管理から開けるアプリ（記録は集めない）</span><span>▶ 流れを見る＝インプットから順に光が流れます</span><span><b class="b">⇄</b>緑の点線＝ISO管理から返す（両方向）</span>'+(show ? '' : '<span>札を押すとくわしく、もう一度押すと開きます</span>')+'</div>'+
    '<h4>インプットが、何をつないでいるか</h4>'+
    '<table><tr><th>アプリ</th><th>アプリで入れるもの</th><th>ISO管理で使うところ</th></tr>'+
    IN.map(r => '<tr'+(r[4] ? ' class="bk"' : '')+'><td>'+(r[4] ? '⇄ ' : '')+esc(r[1])+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[5])+'<br><small>'+esc(r[6])+'</small>'+(r[4] ? '<br><small style="color:#047857;font-weight:700;">返すもの：確認しました・ひとこと問題・今週のひとこと</small>' : '')+'</td></tr>').join("")+
    '</table><p class="note">数字は本物の記録から数えています（1日1回だけ数えて、この端末に覚えます）。</p></div>';
}
function keyStack(){
  return '<div class="rdk"><div class="lg"><span><i class="d"></i>スタックが読むアプリ（読むだけ・書きこまない）</span><span><i class="x"></i>国・県の公開情報（会社の外）</span></div>'+
    '<h4>インプットが、何をつないでいるか</h4>'+
    '<table><tr><th>読むもの</th><th>中身</th><th>スタックがすること</th></tr>'+
    STK_IN.map(r => '<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'<br><small>'+esc(r[2])+'</small></td><td>'+esc(r[3])+'</td></tr>').join("")+
    '</table><p class="note">2026年12月14日時点。朝のコピー＝朝に1回まとめて写す。</p></div>';
}
/* スタックとのつながり(スタックの頭脳がまん中) */
function stackOpt(show){
  return { live:!!show, aria:"スタックとアプリのつながり",
    ins:STK_IN.map((x, i) => ({ label:x[0], sub:x[1], pkt:x[1].split("・")[0], ext:i === STK_IN.length - 1, to:STK_TO[i] || [], detail:["読むもの：" + x[1] + "（" + x[2] + "）", "スタックがすること：" + x[3]] })),
    outs:STK_OUT.map(x => ({ label:x[0], sub:x[2], cls:x[3], detail:[x[1], "届けるもの：" + x[2]] })),
    heads:[["インプット","読むアプリ"],["スタック","読んで、考えて、形にする"],["アウトプット","届け先"]],
    center:{ img:STK_IMG, pill:"頭脳　Gemini 3 Flash" }, R:124,
    caption:["スタックが読んで、考えて、形にする", "会社のアプリは読むだけ。書きこみません", "札を押すと、くわしく出ます"] };
}
function renderStack(el, opt){ css(); radCss(); if (!el) return; el.classList.add("tsg"); const o = stackOpt(!!(opt && opt.show));
  el.innerHTML = '<h3 class="sub">スタックとアプリのつながり</h3>' + radial(o); radialBind(el, o); }
/* 版 12/14-3：マスタ管理とアプリのつながり(マスタ管理の「連動一覧表」と同じ中身。読み込みは1日1回だけ、この端末に覚える) */
async function renderMaster(el, db, opt){ css(); radCss(); if (!el) return; el.classList.add("tsg"); const show = !!(opt && opt.show);
  /* 版 12/14-4：読み込みは7日に1回だけ。連動一覧表(マスタ管理)を開いたり直したりすると、同じ端末ではその場で新しい中身に入れ替わる(読み込み0回) */
  const ck = "tsgMasterW"; let M = null;
  try { const c = JSON.parse(localStorage.getItem(ck) || "null"); if (c && Array.isArray(c.masters) && Date.now() - (c.ms || 0) < 7 * 864e5) M = c.masters; } catch(e){}
  if (!M){ try { const d = await db.collection("renkeiMap").doc("main").get(); M = d.exists ? (d.data().masters || []) : []; try { localStorage.setItem(ck, JSON.stringify({ ms:Date.now(), masters:M })); } catch(e){} } catch(e){ console.error(e); M = []; } }
  if (!M.length){ el.innerHTML = ""; return; }
  const bn = a => String(a || "").replace(/[（(].*$/, "").trim(), use = a => (String(a).match(/（(.*)）/) || [])[1] || "", APPS = [];
  M.forEach(m => (m.apps || []).forEach(a => { const b = bn(a); if (b && !APPS.includes(b)) APPS.push(b); }));
  const short = (t, n) => { t = String(t || "").replace(/^.*?マスタ（(.*)）$/, "$1").replace(/[（(][^）)]*[）)]/g, "").trim(); if (t.length <= n) return t; let o = ""; for (const w of t.split("・")){ if ((o ? o + "・" + w : w).length > n) break; o = o ? o + "・" + w : w; } return o || t.slice(0, n); };
  const o = { live:show, aria:"マスタ管理とアプリのつながり",
    ins:M.map(m => ({ label:m.name, sub:short(m.sub, 14), to:(m.apps || []).map(a => APPS.indexOf(bn(a))), detail:wrapT((m.apps || []).map(a => bn(a) + (use(a) ? "（" + use(a) + "）" : "")).join("・"), 30).slice(0, 2) })),
    outs:APPS.map(a => { const L = M.filter(m => (m.apps || []).some(x => bn(x) === a)); return { label:a, sub:"マスタ " + L.length + "つを使う", detail:wrapT(L.map(m => m.name).join("・"), 30).slice(0, 2) }; }),
    heads:[["インプット","登録するマスタ"],["マスタ管理","1か所で入れて、みんなで使う"],["アウトプット","使うアプリ"]],
    center:{ kicker:"共通の台帳", title:"マスタ管理", sub:"1か所で入れる" }, R:112,
    caption:["マスタを直すと、使うアプリ全部に自動で反映", "札を押すと、つながる先が光ります"] };
  o.noAuto = true; o.zu = "master";   /* 版 12/24-1：ほかの図と同じ動きに（「流れを見る」ボタンなし・1つずつ光って、最後にいっせいに光る） */
  el.innerHTML = '<h3 class="sub">マスタ管理とアプリのつながり</h3>' + radial(o); radialBind(el, o);
  attachFinale(el, o, ["マスタが、使うアプリ全部につながりました", "マスタ " + o.ins.length + "つ　→　アプリ " + o.outs.length + "つ", "1か所で直すと、全部に届きます"]); }
/* 版 12/17-1：関根レーダーのしくみ（アプリのつながりと同じ形。まん中は ISO管理 × スタック。6つの窓口が順に光り、最後に線と丸がいっせいに光る）。読み込みなし */
const RDR_OUT = [["法規制一覧","管理｜順守評価に入る"],["変更管理記録","管理｜いつ・何を・どこへ"],["本日の要注意","管理｜期限・大事な知らせ"],["点検ラクラクの札","発信｜現場のみんなへ"],["スタックの朝の声","発信｜声と図で伝える"],["教育・訓練","実施｜知らせを教育に"],["手順書・点検項目","実施｜直して守る"]];
const RDR_IN = [["国の法令・意見募集","法令の改正・パブコメ",[0,1,2,3,5],"法令の改正"],["長野県警・警察庁","金属盗・防犯",[1,2,3,4,5],"盗難の注意"],["国交省・運輸局","トラック・整備",[1,2,4,6],"整備の通知"],["厚労省・労基署","安全衛生・働き方",[1,3,5,6],"安全衛生"],["長野県の産廃","資源循環保全協会",[0,1,6],"産廃の通知"],["気象庁・道路","警報・通行止め",[2,4],"警報"]];
const RDR_CSS = `
.tsg .rdr .tsgPlay{display:none!important}
.tsg .rdr .ct{font-size:25px!important;letter-spacing:0!important}.tsg .rdr .cap .c1{font-size:15px!important}.tsg .rdr .cap .c2{font-size:13px!important}
.tsg .rdr.fin .rc rect{fill:#3a2408!important;stroke:#fbbf24!important;filter:drop-shadow(0 0 6px #f59e0b)}.tsg .rdr.fin .rc text{fill:#fef3c7!important}
.tsg .rdr.fin .rl{stroke:#fbbf24!important;stroke-width:3!important;filter:drop-shadow(0 0 4px #f59e0b)}
.tsg .rdr.fin .ring{stroke:#fde68a!important;stroke-width:6;filter:drop-shadow(0 0 14px #f59e0b)}.tsg .rdr.fin .core{fill:#3a2408!important}.tsg .rdr.fin .glow{opacity:1}
.tsg .rdr .burst{fill:none;stroke:#fde68a;stroke-width:5;opacity:0;pointer-events:none}
.tsg .rdr.fin .burst{animation:rdrBu 1.6s ease-out 2}@keyframes rdrBu{0%{opacity:1;r:110}100%{opacity:0;r:330}}`;
/* 版 12/17-2：インプットが1つずつ光り、全部終わると線と丸がいっせいに光る図（関根レーダー・点検ラクラクで使う） */
function finaleDiagram(el, title, o, finCap){ css(); radCss(); if (!el) return; el.classList.add("tsg");
  if (!document.getElementById("rdrCss")){ const st = document.createElement("style"); st.id = "rdrCss"; st.textContent = RDR_CSS; document.head.appendChild(st); }
  el.innerHTML = '<h3 class="sub">' + esc(title) + '</h3>' + radial(o); radialBind(el, o);
  attachFinale(el, o, finCap);
}
function attachFinale(el, o, finCap){ const W = el.querySelector(".rdw"); if (!W) return; W.classList.add("rdr");
  if (!document.getElementById("rdrCss")){ const st = document.createElement("style"); st.id = "rdrCss"; st.textContent = RDR_CSS; document.head.appendChild(st); }
  const ring = W.querySelector("circle.ring"), bu = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  if (ring){ bu.setAttribute("cx", ring.getAttribute("cx")); bu.setAttribute("cy", ring.getAttribute("cy")); bu.setAttribute("r", 110); bu.setAttribute("class", "burst"); ring.parentNode.appendChild(bu); }
  const D = TSG_D[TSG_D.length - 1], C = W.querySelectorAll(".cap text");
  let idx = 0, T = null, last = 0, seen = false;
  const cap = a => { for (let k = 0; k < 3; k++) if (C[k]) C[k].textContent = a[k] || ""; };
  /* 版 12/24-1：光った札の説明を、スタックにも読んでもらう（つないでいるときだけ。window.TSG_SAY は環境への取り組みが用意する） */
  /* 版 12/30-1：スタックの連絡帳 12/29 のお願い。自動のときは、ページを開いてからひと回り目だけ読ませる（書き込みを減らす）。スタックとつないでいるときは、札の間を12秒にする */
  let round = 0;
  const stk = () => { try { return localStorage.getItem("isoShowStack") === "1" && !!window.TSG_SAY; } catch(e){ return false; } };
  const gap = () => stk() ? 12000 : 7000;
  const say = () => { if (round > 0) return; try { if (window.TSG_SAY) window.TSG_SAY([0, 1, 2].map(k => C[k] ? C[k].textContent : "").filter(Boolean).join("。")); } catch(e){} };
  const finale = () => { W.querySelectorAll(".on,.dim").forEach(z => z.classList.remove("on", "dim")); W.classList.add("fin"); cap(finCap); };
  const step = () => { clearTimeout(T); if (!document.body.contains(W)) return;
    if (!seen || document.hidden || Date.now() - last < 20000 || Date.now() < (D.hold || 0)){ T = setTimeout(step, 1500); return; }   /* 版 12/29-1：スタックの合図のあいだは止める */
    if (idx < o.ins.length){ W.classList.remove("fin"); D.select("i" + idx, true); idx++; say(); T = setTimeout(step, gap()); }   /* 版 12/24-1：ゆっくりに（4.2秒→7秒） */
    else { finale(); say(); idx = 0; round++; T = setTimeout(step, Math.max(10000, gap())); } };
  el.addEventListener("click", () => { last = Date.now(); W.classList.remove("fin"); }, true);
  try { new IntersectionObserver(es => es.forEach(e => { seen = e.isIntersecting; })).observe(W); } catch(e){ seen = true; }
  T = setTimeout(step, 1200);
}
function renderRadar(el, opt){
  finaleDiagram(el, "関根レーダーのしくみ", { zu:"radar", live:true, noAuto:true, shortCap:true, aria:"関根レーダーのしくみ",
    ins:RDR_IN.map(x => ({ label:x[0], sub:x[1], to:x[2], pkt:x[3], detail:["読むもの：" + x[1], "届く先：" + x[2].map(j => RDR_OUT[j][0]).join("・")] })),
    outs:RDR_OUT.map(x => ({ label:x[0], sub:x[1], got:x[0], detail:[x[1].split("｜")[1], "区分：" + x[1].split("｜")[0]] })),
    heads:[["インプット","国・県・警察の窓口"],["関根レーダー","見張って、知らせる"],["アウトプット","管理・発信・実施"]],
    center:{ kicker:"毎朝5時台", title:"関根レーダー", sub:"国・県・警察を見張る" }, R:124,   /* 版 12/17-4：まん中は関根レーダー（ISO管理 × スタックは上の図だけ） */
    caption:["国・県・警察の知らせを、関根レーダーが毎朝見張る", "管理・発信・実施に、自動で書きこむ", "札を押すと、くわしく出ます"] },
    ["国・県・警察の知らせが、ぜんぶ形になりました", "窓口 " + RDR_IN.length + "つ　→　管理・発信・実施 " + RDR_OUT.length + "つ", "すべて証拠つきで残っています"]);
}
/* 版 12/17-2：点検ラクラクのしくみも、同じ線・同じ光の図にした（点検ラクラクの shikumi.html と同じ中身） */
const TKS_IN = [["車のQR","運転手がスマホで読む",[0,2],"QRを読む","車に貼ったQRを読むと、その車の点検画面がすぐ開く"],["点検した人","社員の一覧（マスタ）",[0,4],"点検した人","社員の一覧から選ぶ（1日1回だけ読む）"],["関根カレンダー","だれがどの車に乗る予定か",[1,2,3],"乗る予定","乗る予定の車と、点検の記録を見くらべる"],["不具合の報告","写真もつけられる",[5,3,9],"不具合","事務所の一覧に届き、何日たったかも出る"],["関根レーダー","天気・道路・警察の知らせ",[6,9],"知らせ","毎朝の知らせから1件えらんで、保存の上に流す（版 12/19-1）"],["電話依頼","電話で受けた引き取り",[7,9],"引き取り","引き取り希望だけが届き、未回収がレーダーで光る（ホームは朝と昼に1回ずつ）"],["取引先・契約","マスタ管理の会社とマニフェスト",[8],"取引先","電子か紙か・品名・処分先を、1日1回だけ読む"],["外注・本日の指令","外注の予定と、電話依頼の指令",[9,6],"外注・指令","外注は1日1回。本日の指令は電話依頼で書き、ホームと保存の上に出る（版 12/19-10）"]];
const TKS_OUT = [["本日の点検","出発ボードが光る"],["未点検車両一覧","予定の車に記録なし"],["毎日の記録","スプレッドシートに自動"],["月のまとめ・PDF","月1回 自動"],["ISO管理へ報告","車ごとの点検率"],["不具合報告","直した・対応不可はISO管理へ"],["毎朝の注意・指令","保存の上に出る"],["引き取りの依頼","行きますで本部へ送信"],["取引先とルート","電子か紙か・行き先・地図"],["ホームの今日の情報","不具合・車検などが流れる"],["環境手順書（資料室）","見た記録はISO管理へ"]];
function renderTenken(el){
  finaleDiagram(el, "点検ラクラクのしくみ", { zu:"tenken", live:true, noAuto:true, shortCap:true, aria:"点検ラクラクのしくみ",
    ins:TKS_IN.map(x => ({ label:x[0], sub:x[1], to:x[2], pkt:x[3], detail:[x[4], "届く先：" + x[2].map(j => TKS_OUT[j][0]).join("・")] })),
    outs:TKS_OUT.map(x => ({ label:x[0], sub:x[1], got:x[0], detail:[x[1]] })),
    heads:[["インプット","読むもの・選ぶもの"],["点検ラクラク","QRを読むだけ"],["アウトプット","自動でできるもの"]],
    center:{ kicker:"車両点検", title:"点検ラクラク", sub:"QRを読むだけ" }, R:124,
    caption:["QRを読んで点検するだけで、記録と報告が自動でできる", "手入力・手で作るPDFはいらない", "札を押すと、くわしく出ます"] },
    ["点検の記録が、ぜんぶ形になりました", "インプット " + TKS_IN.length + "つ　→　アウトプット " + TKS_OUT.length + "つ", "手入力なしで、毎日つながっています"]);
}
window.TSG = { radial, radialBind, radCss, css, render, renderStack, renderMaster, renderTenken, renderRadar, count, IN, OUT, STK_IN, STK_OUT, TKS_IN, TKS_OUT, select:tsgSelect, play:tsgPlay, story:tsgStory };
})();
