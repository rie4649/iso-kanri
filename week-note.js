/* 版 12/12-19：今週のひとこと周知（ヒヤリ予報を含む）
   ・入れ物は isoSettings/weekNote の1件だけ（点検ラクラクはこれを1件読むだけ）
     { items:[{id,cat,text,months:[月],link,linkT,auto,off}], pins:{ 週:{id,cat,text,why,link,linkT,src} }, used:{元の記録のid:週}, upd }
   ・週は月曜はじまり("2026-12-14")。決め方：その週の「急ぎ」(pins) → 季節のもの → 順番に回す
   ・急ぎは、ヒヤリハット・苦情・法改正(変更管理記録)の新しいものから自動で作る */
(function(){
const WN = {};
WN.weekKey = function(d){ d = new Date(d || Date.now()); d.setHours(0,0,0,0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
WN.addWeeks = function(w, n){ const d = new Date(w + "T00:00:00"); d.setDate(d.getDate() + 7 * n); return WN.weekKey(d); };
/* 決め方（点検ラクラクの daily.html にも同じものが入っています。変えるときは両方） */
WN.pick = function(doc, week){
  doc = doc || {}; week = week || WN.weekKey();
  const pin = (doc.pins || {})[week]; if (pin && pin.text) return Object.assign({ why: "急ぎ" }, pin);
  const m = Number(week.slice(5, 7)), n = Math.floor(new Date(week + "T00:00:00").getTime() / 604800000);
  const ok = (doc.items || []).filter(x => !x.off && x.text);
  const season = ok.filter(x => (x.months || []).length && x.months.indexOf(m) >= 0), plain = ok.filter(x => !(x.months || []).length);
  if (season.length && (n % 2 === 0 || !plain.length)) return Object.assign({ why: "季節" }, season[Math.floor(n / 2) % season.length]);
  if (plain.length) return Object.assign({ why: "順番" }, plain[n % plain.length]);
  return null;
};
/* 職場のあんぜんサイト(厚生労働省)のヒヤリ・ハット事例。題名とリンクだけ（中身はサイトで読む） */
WN.ANZEN = [
  { w:/転倒|転ん|すべ|滑|つまず|凍/, t:"同僚作業員と鉄板を運搬中、足がもつれ転倒しそうになった", u:"https://anzeninfo.mhlw.go.jp/hiyari/hiy_0352.html" },
  { w:/転落|落ち|荷台|高い|フォーク/, t:"フォークリフトのパレットに荷物を積み下ろし作業中、作業場から転落しそうになった", u:"https://anzeninfo.mhlw.go.jp/hiyari/hiy_0072.html" },
  { w:/倒れ|崩れ|下敷|ずれ/, t:"ミキサーがずれ落ちて倒れ、下敷きになりそうになった", u:"https://anzeninfo.mhlw.go.jp/hiyari/hiy_0040.html" },
  { w:/はさま|挟|巻き込|揺れ|吊|クレーン/, t:"積み荷をハンドフリーで移動中、バランスを崩して揺れた", u:"https://anzeninfo.mhlw.go.jp/hiyari/hiy_0175.html" }
];
WN.ANZEN_TOP = { t:"ヒヤリ・ハット事例の一覧（職場のあんぜんサイト）", u:"https://anzeninfo.mhlw.go.jp/hiyari/anrdh00.html" };
WN.anzenFor = function(text){ const a = WN.ANZEN.find(x => x.w.test(text || "")) || WN.ANZEN_TOP; return { link: a.u, linkT: a.t }; };
/* はじめから入れておく文（会社名・人の名前は入れない。ISO管理の画面で直せます） */
WN.DEFAULT = [
  { id:"s1", cat:"安全（季節）", months:[12,1,2], text:"朝は路面が凍ります。トラックの乗り降りは、手すりを持って3点で体を支える" },
  { id:"s2", cat:"安全（季節）", months:[12,1,2], text:"雪の日は車間を長く、急ブレーキをしない。荷台の雪は落としてから走る" },
  { id:"s3", cat:"安全（季節）", months:[7,8], text:"暑い日はこまめに水と塩分。めまいがしたら、すぐ休んで声をかける" },
  { id:"s4", cat:"環境（季節）", months:[6,9,10], text:"大雨の前に、油の缶やバッテリーは屋根の下へ。雨で油が流れ出さないように" },
  { id:"s5", cat:"安全（季節）", months:[3,4,5], text:"風の強い日は、荷台のネットとロープをもう一度確認。軽い物が飛ばないように" },
  { id:"e1", cat:"緊急のとき", text:"油がもれたら：吸着マットで止める → 側溝や川へ流さない → 事務所へ電話" },
  { id:"e2", cat:"緊急のとき", text:"火が出たら：大声で知らせる → 消火器 → 119番 → 事務所へ連絡" },
  { id:"r1", cat:"守らないとどうなるか", text:"分別をまちがえると、処分先で受け取ってもらえず、やり直しになります" },
  { id:"a1", cat:"自分の仕事と環境", text:"待つときはエンジンを止める。アイドリングを止めると、軽油と二酸化炭素がへります" },
  { id:"a2", cat:"自分の仕事と環境", text:"重機の下をのぞいて、油のしみがないか毎朝確認。土と川をよごさないために" },
  { id:"a3", cat:"自分の仕事と環境", text:"粉じんが出る作業は、水をまいてから。近所への迷惑と、自分の体を守ります" },
  { id:"a4", cat:"近所への気くばり", text:"朝早い時間と夕方は、重機やプレスの音に気をつける。近所の声は大切な情報です" }
];
const cut = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n) + "…" : s; };
/* 台帳から自動で作る文（環境目標・著しい環境側面）。毎回作り直す */
const idOf = x => x.id || x._id || "";   // 家の画面のデータは _id
WN.autoItems = function(regs){
  const R = k => (regs || []).filter(x => x.reg === k && !x.draft), out = [];
  R("objectives").filter(x => x.target || x.goal).slice(0, 4).forEach(x => out.push({ id:"o_" + idOf(x), auto:true, cat:"環境目標", text:"今の環境目標：" + cut(x.act ? x.act + "「" + (x.target || x.goal) + "」" : (x.target || x.goal), 60) }));
  R("sigAspects").filter(x => x.sig === "◎" && x.manName).slice(0, 5).forEach(x => out.push({ id:"g_" + idOf(x), auto:true, cat:"自分の仕事と環境", text:cut(x.manName, 30) + (x.action ? "：" + cut(x.action, 40) : "") + "（大事な環境のポイント）" }));
  return out;
};
/* 版 12/12-11：本物の環境方針(ISO管理の「会社情報」に入っている文)から自動で作る。「・項目名」の行と、その次の行を1つの文に。方針を改定すれば文も変わる */
WN.policyItems = function(text){
  const L = String(text || "").split("\n").map(x => x.trim()), out = [];
  const ri = L.indexOf("環境理念"); if (ri >= 0 && L[ri + 1]) out.push({ id:"pol_0", auto:true, cat:"環境方針", text:"環境理念：" + L[ri + 1] });
  L.forEach((x, i) => { if (/^・/.test(x) && L[i + 1] && !/^・/.test(L[i + 1])) out.push({ id:"pol_" + (out.length + 1), auto:true, cat:"環境方針", text:"環境方針「" + x.slice(1) + "」：" + L[i + 1] }); });
  return out;
};
/* 急ぎの候補：この2週間のヒヤリハット・苦情・法改正 */
WN.urgent = function(regs){
  const lim = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10), R = k => (regs || []).filter(x => x.reg === k && !x.draft && String(x.date || "") >= lim), out = [];
  R("comms").filter(x => x.kind === "苦情").forEach(x => out.push({ src:idOf(x), cat:"お客さま・近所の声", text:"声がありました：" + cut(x.content, 34) + (x.response ? " → " + cut(x.response, 26) : ""), pr:1 }));
  R("nearMiss").forEach(x => { const a = WN.anzenFor((x.what || "") + (x.cause || "")); out.push(Object.assign({ src:idOf(x), cat:"ヒヤリ予報", text:"社内のヒヤリ：" + cut(x.what, 34) + (x.measure ? " → " + cut(x.measure, 26) : ""), pr:2 }, a)); });
  R("changes").filter(x => x.kind === "法改正").forEach(x => out.push({ src:idOf(x), cat:"法律の変わったところ", text:"法律が変わりました：" + cut(x.content, 50), pr:3 }));
  return out.sort((a, b) => a.pr - b.pr);
};
/* ISO管理を開いたとき(1日1回)：自動の文を作り直し、急ぎを空いている週に入れる。変わったときだけ書く */
WN.refresh = async function(db, regs, force){
  const day = new Date().toISOString().slice(0, 10);
  try { if (!force && localStorage.getItem("weekNoteDay") === day) return null; } catch(e){}
  const ref = db.collection("isoSettings").doc("weekNote"), snap = await ref.get(), doc = snap.exists ? snap.data() : {};
  const before = JSON.stringify(doc);
  const manual = (doc.items && doc.items.length ? doc.items : WN.DEFAULT).filter(x => !x.auto && x.id !== "p1");   // p1(仮の方針の文)は使わない
  let pol = []; try { const pf = await db.collection("companyInfo").doc("profile").get(); pol = WN.policyItems(pf.exists ? pf.data().policy : ""); } catch(e){}
  const offAuto = {}; (doc.items || []).filter(x => x.auto && x.off).forEach(x => offAuto[x.id] = 1);
  doc.items = manual.concat(pol, WN.autoItems(regs)).map(x => offAuto[x.id] ? Object.assign(x, { off:true }) : x);
  doc.pins = doc.pins || {}; doc.used = doc.used || {};
  const now = WN.weekKey();
  Object.keys(doc.pins).forEach(w => { if (w < WN.addWeeks(now, -12)) delete doc.pins[w]; });   // 古いものは消す
  let w = now;
  WN.urgent(regs).filter(u => u.src && !doc.used[u.src]).forEach(u => {
    while (doc.pins[w]) w = WN.addWeeks(w, 1);
    doc.pins[w] = { id:"u_" + u.src, cat:u.cat, text:u.text, src:u.src, link:u.link || "", linkT:u.linkT || "" }; doc.used[u.src] = w;
  });
  /* 版 12/12-19：点検ラクラクの日常点検で、油もれ・飛散の項目に「否」が出たら(この7日)、急ぎとして空いている週に入れる */
  try { if (window.TenkenStats){
    const t0 = new Date(), lim = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    const L = [await TenkenStats.month(t0.getFullYear(), t0.getMonth() + 1)];
    if (t0.getDate() < 8){ const p = new Date(t0.getFullYear(), t0.getMonth() - 1, 1); L.push(await TenkenStats.month(p.getFullYear(), p.getMonth() + 1)); }
    L.flatMap(r => r.envList || []).filter(x => x.date >= lim).forEach(x => {
      const src = "t_" + x.date + "_" + x.vehicle + "_" + x.no; if (doc.used[src]) return;
      let wk = now; while (doc.pins[wk]) wk = WN.addWeeks(wk, 1);
      const oil = x.no === "2-3";
      doc.pins[wk] = { id:"u_" + src, cat:"点検で見つかった", text:"点検で「" + x.name + "」が見つかりました（" + x.vehicle + "）。" + (oil ? "地面に油が落ちていないか見て、落ちていたら吸着マットで止める" : "走る前にネットと荷台をもう一度確かめる"), src:src, link:"", linkT:"" };
      doc.used[src] = wk;
    }); } } catch(e){ console.warn("点検の見張り", e); }
  /* 版 12/12-12：機械作業(関根カレンダー・機械作業アプリの calendarEvents の kind:"machine")がある週に、重機の注意を出す。
     急ぎが入っていない週だけ。毎週にならないよう、前に出してから3週あける */
  try {
    const ms = await db.collection("calendarEvents").where("kind", "==", "machine").get();
    const jobs = ms.docs.map(d => d.data());
    [now, WN.addWeeks(now, 1)].forEach(wk => {
      if (doc.pins[wk]) return;
      if (doc.lastMachine && WN.addWeeks(doc.lastMachine, 3) > wk) return;
      const we = WN.addWeeks(wk, 1), n = jobs.filter(v => { const s = String(v.date || ""), e = String(v.endDate || v.date || ""); return s && s < we && e >= wk; }).length;
      if (!n) return;
      doc.pins[wk] = { id:"k_" + wk, cat:"機械作業", text:"今週は現場での機械作業が" + n + "件あります。重機の下の油もれを確認し、吸着マットを積んでいくこと", link:WN.ANZEN[3].u, linkT:WN.ANZEN[3].t };
      doc.lastMachine = wk;
    });
  } catch(e){ console.warn("機械作業", e); }
  if (JSON.stringify(doc) !== before){ doc.upd = Date.now(); await ref.set(doc); }
  try { localStorage.setItem("weekNoteDay", day); } catch(e){}
  return doc;
};
window.WN = WN;
})();
