/* =====================================================================
   版 12/11-12：前回と同じ形の報告書(①〜⑯)・アウトプット一覧を足した。版 12/11-3：マネジメントレビューを、紙の様式のとおりに書いて・印刷する
     ① 報告書（EMS-C-04）… 6つの「まとめ」。1年分の記録から下書きが自動で入る(mr-report.js の mrCollect)。直して使う
     ② 記録（EMS-C-05）… 社長と話したあとに書く。改善の機会・変更の必要性(有・無と内容)×3、総評、コメント、社長の指示に対する対応結果×3
   保存：isoRegisters/review_mr_{年度}(reg:"review")。前のつくりの欄(report・decision・evaluation)にも同じ中身を入れて、一覧やホームでも見えるようにする
   plan.html の db・rows・esc・toast・today・ISO_REG_COL を使う
   ===================================================================== */
const MR04 = [
  ["c4obj", "環境目的・目標の達成状況", "・環境目的目標書兼環境目的の実施計画書\n・行動計画書および進捗管理記録\n・是正処置兼不適合記録"],
  ["c4audit", "監査（内部・外部）の結果", "・監査結果記録\n・法規制等順守評価記録\n・「審査指摘事項」\n・上記同じ"],
  ["c4ext", "社外からの情報および苦情", "・提案・情報記録\n・クレーム報告書\n・上記同じ"],
  ["c4perf", "当社の環境パフォーマンス", "・行動計画書および進捗記録\n・各種統計資料"],
  ["c4env", "変化している周囲の状況", "・法規制情報入手記録\n・提案・情報記録\n・環境法規制特定書"],
  ["c4other", "その他", "・前回までのMRの結果に対するフォローアップ\n・是正処置および予防処置の状況\n・改善のための提案"]];
const MR05 = [["Pol", "環境方針"], ["Obj", "環境目的・環境目標"], ["Oth", "その他の要素"]];
let mrEd = null;

/* 版 12/11-12：前回(2024-2025)の「マネジメントレビュー報告書」と同じ形(①〜⑯・本年度の変化・結論と次年度重点)の下書き。
   記録から数字を自動で入れる。記録がないところは「（ここに書く）」。社名・人名はコードに書かない(記録から出す) */
const MRF = [["f01","① 環境パフォーマンス"],["f02","② エネルギー使用"],["f03","③ 順守義務（行政等照会記録）"],["f04","④ 環境側面"],["f05","⑤ 取引先リスク（環境配慮状況の評価）"],["f06","⑥ 教育訓練"],["f07","⑦ 定期テスト"],["f08","⑧ 騒音チェック"],
  ["f09","⑨ 安全衛生パトロール"],["f10","⑩ フロン排出抑制法（エアコン点検）"],["f11","⑪ 社内クリーン度チェック"],["f12","⑫ 法規制変更等"],["f13","⑬ 油水分離槽水質検査"],["f14","⑭ 金属拾い出し"],["f15","⑮ 地域貢献"],["f16","⑯ SDGs目標値"],["f17","～本年度の変化まとめ～"],["f18","結論と次年度重点事項"]];
const MRO = [["o1","1. 環境パフォーマンス改善に関する決定"],["o2","2. 順守義務（法令対応）に関する決定"],["o3","3. リスク・機会への対応に関する決定"],["o4","4. 目的・目標の見直しに関する決定"],["o5","5. 資源配分（リソース）に関する決定"],["o6","6. EMS（環境マネジメントシステム）の改善に関する決定"],["o7","7. その他の決定事項"]];
function mrFull(d){
  const n = v => Math.round(v).toLocaleString(), pc = (a, b) => b ? ((a - b) / b * 100) : null, sg = v => v == null ? "" : (v <= 0 ? "▲"+Math.abs(v).toFixed(1) : "+"+v.toFixed(1))+"%", fdx = s => String(s || "").slice(0, 10).replace(/-/g, ".");
  const W = "（ここに書く）", o = {};
  o.f01 = d.briqNow != null ? "・センダライ粉ブリケット化再生率："+d.fy+"-"+(d.fy+1)+"年度 "+d.briqNow.toFixed(1)+"％"+(d.briqPrev != null ? "　前年度"+(d.briqNow >= d.briqPrev ? "+" : "▲")+Math.abs(d.briqNow - d.briqPrev).toFixed(1)+"PT" : "")+(d.briq3 != null ? "\n・3年平均："+d.briq3.toFixed(1)+"％ → 目標80％に向けて改善継続" : "") : "・センダライ粉ブリケット化再生率："+W+"（取扱量の表にブリケット・センダライ粉を入れると自動で出ます）";
  const ln = Object.keys(d.lifeNow || {});
  o.f02 = [d.dsl ? "・軽油使用量："+n(d.liters)+"L／年"+(d.litersP ? "（前年度 "+n(d.litersP)+"L、"+sg(pc(d.liters, d.litersP))+"）" : "") : "・軽油使用量："+W,
    d.dsl ? "・CO₂排出量：約"+n(d.co2)+"トン／年（軽油×2.58）"+(d.co2P ? "（前年度 約"+n(d.co2P)+"トン）" : "") : "",
    ln.length ? "・"+ln.map(k => k+" "+n(d.lifeNow[k])+(d.lifePrev[k] ? "（前年度 "+n(d.lifePrev[k])+"、"+sg(pc(d.lifeNow[k], d.lifePrev[k]))+"）" : "")).join("・") : "・ガス・電気・水道の使用量："+W,
    "・次年度目標："+(d.dsl ? "軽油 前年比3％削減（"+n(d.liters * 0.97)+"L／"+n(d.co2 * 0.97)+"トン以下）" : W)+"　ライフライン 前年比5％削減"].filter(Boolean).join("\n");
  o.f03 = d.inquiries.length ? "行政等照会記録："+d.inquiries.length+"件\n"+d.inquiries.map(q => "・"+fdx(q.date)+"　"+(q.party ? q.party+"　" : "")+q.content+(q.result ? "　→ "+q.result : "")).join("\n") : "行政等照会記録："+W+"（カレンダーの「行政照会」や、コミュニケーションの「行政対応」に入れると自動で出ます）";
  o.f04 = W+"（取扱量の増えた・減った品目。例：ダライ粉 ▲○％、アルミ 大幅増）";
  const vr = { A:0, B:0, C:0 }; d.vendorsAll.forEach(v => vr[v.c.rank]++);
  o.f05 = d.vendorsAll.length ? d.vendorsAll.map(v => "・"+v.name+"　合計"+v.c.total+"点　"+v.c.rank+"ランク").join("\n")+"\n評価基準：認証有無（ISO14001／エコアクション21）・環境方針・CO₂削減目標・法令順守・事故　Aランク："+vr.A+"社、Bランク："+vr.B+"社、Cランク："+vr.C+"社" : "取引先チェック："+W;
  o.f06 = d.trainEdu.length ? "→　"+[...new Set(d.trainEdu)].join("・") : "→　"+W;
  o.f07 = d.trainTest.length ? "→　"+[...new Set(d.trainTest)].join("・") : "→　"+W;
  o.f08 = d.dbAvg != null ? "→　年間平均値　"+d.dbAvg.toFixed(1)+"dB（"+d.noise.length+"回）" : "→　"+W;
  o.f09 = d.patrol ? "→　"+d.patrolMonths+"か月実施（"+d.patrol+"回）・"+(d.patrolNg ? "不備 "+d.patrolNg+"件" : "すべての月で不備なし") : "→　"+W;
  o.f10 = d.freon.length ? "→　点検 "+d.freon.length+"回・"+(d.freonNg ? "異常 "+d.freonNg+"件" : "点検結果「不備なし」") : "→　"+W;
  o.f11 = d.cl ? "→　"+d.clAvg.toFixed(1)+"％（"+d.cl+"回の平均）" : "→　"+W;
  o.f12 = d.changes.length || d.horei.length ? "→　"+[d.horei.length ? "法令の確認 "+d.horei.length+"件" : "", d.changes.length ? "変わったこと "+d.changes.length+"件："+d.changes.map(x => String(x.content || "").slice(0, 24)).join("／") : ""].filter(Boolean).join("　") : "→　大きな変化なし";
  o.f13 = d.water.length ? "→　"+d.water.map(w => fdx(w.date)+" pH "+(w.ph || "-")+"・ノルマルヘキサン "+(w.nhex || w.nHexane || "-")+"mg/L").join("／")+"　法令基準を順守" : "→　"+W;
  o.f14 = d.metal.length ? "→　拾い出し "+d.metal.length+"回・"+n(d.metalYen)+"円" : "→　拾い出しの記録なし（片付けが進み量が減少）。"+W;
  o.f15 = d.donationN ? "→　"+Object.keys(d.donation).map(k => k+" "+d.donation[k]+"回").join("・")+"（計 "+d.donationN+"回）" : "→　"+W;
  o.f16 = "→　水質・ブリケット率："+(d.briqNow != null ? "ブリケット化率 "+d.briqNow.toFixed(1)+"％" : W)+(d.water.length ? "・水質は基準内" : "")+"\n→　"+W+"（若年層の採用など、SDGsの目標ごとの結果）";
  o.f17 = ["・前回の監査結果 → "+(d.ext.length ? "外部審査の指摘 "+d.ext.length+"件（対応済み "+d.ext.filter(x => x.status === "対応済み").length+"件）" : W),
    d.audits.length ? "・内部監査 → "+d.audits.map(a => fdx(a.date)+"："+String(a.findings || "指摘なし").split("\n")[0]).join("／") : "・内部監査 → "+W,
    d.follow && d.follow.length ? "・前回の指示のその後\n"+d.follow.map(f => "　"+f.inst+" → "+f.status).join("\n") : ""].filter(Boolean).join("\n");
  o.f18 = ["・センダライ粉再生率80％達成に向けた工程改善", "・軽油使用量・CO₂排出量の3％削減"].concat(d.todo.slice(0, 5).map(t => "・"+t)).join("\n");
  return o;
}
function mrOut(d){
  const n = v => Math.round(v).toLocaleString(), T = "（ここに書く）";
  return {
    o1: ["・センダライ粉ブリケット化の再生率向上　→ 目標：80％達成に向けて工程改善を継続", "・軽油使用量・CO₂排出量の削減　→ 次年度目標：前年比3％削減（"+(d.dsl ? n(d.liters * 0.97)+"L／"+n(d.co2 * 0.97)+"t以下" : T)+"）", "・エネルギー（電気・ガス・水道）使用量の削減　→ 次年度目標：前年比5％削減"].join("\n"),
    o2: d.legal.ng.length ? d.legal.ng.map(x => "・"+x+" への対応").join("\n") : "・"+T,
    o3: d.risksHigh.length ? d.risksHigh.map(x => "・"+(x.risk || x.content || x.name || "")).join("\n") : "・取引先環境配慮チェック体制の継続\n・"+T,
    o4: "・"+T+"（目標の追加・見直し。例：金属拾い出しの目標の見直し）",
    o5: "・安全衛生パトロールの継続実施（毎月）\n・教育訓練の継続\n・"+T,
    o6: "・"+T+"（手順書・マニュアル・文書体系の見直し）",
    o7: "・地域貢献活動（清掃・寄付・教材提供）の継続\n・騒音測定の継続（月次）\n・フロン排出抑制法点検の継続（四半期）\n・クリーン度チェックの維持"
  };
}
async function mrFillFull(){
  if (!mrEd) return; toast("1年分の記録を集めています…");
  try { const d = await mrCollect(mrEd.mrFy); const f = mrFull(d), o = mrOut(d);
    MRF.forEach(([k]) => { if (!mrEd[k]) mrEd[k] = f[k]; }); MRO.forEach(([k]) => { if (!mrEd[k]) mrEd[k] = o[k]; }); mrEd._full = true; mrEdRender(); toast("入れました。直して保存してください");
  } catch(e){ console.error(e); toast("集められませんでした: "+e.message); }
}
function mrDraft(d){
  const L = a => a.filter(Boolean).join("\n");
  return {
    c4obj: L(d.objectives.map(o => "・"+o.kubun+"："+(o.auto || o.target.split("\n")[0] || "")+(o.status ? "（"+o.status+"）" : ""))),
    c4audit: L([d.audits.length ? "・内部監査 "+d.audits.map(a => String(a.date).replace(/-/g, "/")+"："+String(a.findings || "指摘なし").split("\n")[0]).join("／") : "・内部監査の記録なし",
      d.ext.length ? "・外部審査の指摘 "+d.ext.length+"件（対応済み "+d.ext.filter(x => x.status === "対応済み").length+"件）" : "",
      d.legal.n ? "・順守評価：順守 "+d.legal.ok+"・非該当 "+d.legal.na+"・要改善 "+d.legal.ng.length : ""]),
    c4ext: L(["・苦情 "+d.complaints.length+"件"+(d.complaints.length ? "："+d.complaints.map(x => String(x.content || "").slice(0, 30)).join("／") : ""), "・お客様の依頼（電話依頼）"+d.plog+"件・対応完了 "+d.plogDone+"件", d.comms.length ? "・外部とのやりとり "+d.comms.length+"件" : ""]),
    c4perf: L([d.dsl ? "・軽油 "+Math.round(d.liters).toLocaleString()+" L"+(d.litersP ? "（前年度 "+Math.round(d.litersP).toLocaleString()+" L）" : "") : "", d.water.length ? "・水質検査 "+d.water.length+"回"+(d.phs.length ? "（pH "+Math.min(...d.phs)+"〜"+Math.max(...d.phs)+"）" : "") : "", d.noise.length ? "・騒音チェック "+d.noise.length+"回" : "",
      d.freon.length ? "・フロン簡易点検 "+d.freon.length+"回・異常 "+d.freonNg+"件" : "", d.cl ? "・クリーン度チェック "+d.cl+"回・平均 "+d.clAvg.toFixed(1)+"点" : "", d.patrol ? "・安全衛生パトロール "+d.patrol+"回" : ""]),
    c4env: L([d.changes.length ? "・変わったこと "+d.changes.length+"件："+d.changes.map(x => String(x.content || "").slice(0, 28)).join("／") : "・大きな変化なし", d.legal.ng.length ? "・法令で要改善："+d.legal.ng.join("／") : ""]),
    c4other: L([d.follow && d.follow.length ? "【前回の指示のその後】\n"+d.follow.map(f => "・"+f.inst+" → "+f.status).join("\n") : "", d.todo.length ? "【改善が必要なこと】\n"+d.todo.map(t => "・"+t).join("\n") : ""])
  };
}
async function openMrEd(fy, id){
  const ex = id ? rows.find(r => r.id === id) : rows.find(r => r.reg === "review" && !r.draft && (r.id === "review_mr_"+fy || r.mrFy === fy));
  let x = ex ? { ...ex } : null;
  if (!x || !MR04.some(m => x[m[0]])){
    toast("1年分の記録を集めています…");
    try { const d = await mrCollect(fy || ycFy() - 1); const f = mrFull(d), o = mrOut(d); x = { ...f, ...o, ...(x || {}), ...mrDraft(d), mrFy:d.fy, _auto:true }; } catch(e){ console.error(e); toast("集められませんでした: "+e.message); if (!x) return; }
  }
  mrEd = x; mrEdRender();
}
function mrEdRender(){
  const x = mrEd, el = document.getElementById("mrEd") || document.body.appendChild(Object.assign(document.createElement("div"), { id:"mrEd" }));
  el.style.cssText = "position:fixed;inset:0;z-index:95;background:#f1f5f9;overflow:auto;";
  const v = k => esc(x[k] || ""), yn = k => '<span style="display:inline-flex;gap:6px;">'+["有","無"].map(o => '<button type="button" class="btn sm'+(x[k] === o ? ' pri' : '')+'" onclick="mrEd[\''+k+'\']=\''+o+'\';mrEdRender()">'+o+'</button>').join("")+'</span>';
  const ta = (k, ph, h) => '<textarea id="me_'+k+'" style="width:100%;min-height:'+(h || 70)+'px;font-size:15px;box-sizing:border-box;" placeholder="'+esc(ph || "")+'" oninput="mrEd[\''+k+'\']=this.value">'+v(k)+'</textarea>';
  const fy = x.mrFy;
  el.innerHTML = '<header class="bz" style="position:sticky;top:0;z-index:2;"><button class="back" onclick="mrEdClose()">← もどる</button><div><h1>マネジメントレビュー（'+(fy ? fy+'年度' : '')+'）</h1></div></header>'+
    '<div class="wrap" style="max-width:860px;">'+
    (x._auto ? '<div class="card" style="background:#ecfdf5;border-color:#86efac;">1年分の記録から、<b>報告書（C-04）の「まとめ」の下書き</b>を自動で入れました。直してから保存してください。</div>' : '')+
    '<div class="sHd"><h2>① 報告書（EMS-C-04）<small>社長に出す前に書く</small></h2></div>'+
    '<div class="card"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;"><div><label>報告日</label><input type="date" id="me_c4date" value="'+v("c4date")+'" onchange="mrEd.c4date=this.value"></div><div><label>作成・報告者</label><input id="me_c4by" value="'+esc(x.c4by || "環境管理責任者")+'" oninput="mrEd.c4by=this.value"></div></div></div>'+
    MR04.map(([k, n, src]) => '<div class="card"><b style="font-size:16px;color:var(--navy);">'+n+'</b><div class="sTip" style="white-space:pre-wrap;margin:2px 0 6px;">情報源（資料）：'+esc(src.replace(/\n/g, " "))+'</div>'+ta(k, "まとめ", 110)+'</div>').join("")+
    '<div class="sHd"><h2>③ 報告書（前回 2024-2025年度と同じ形）<small>①〜⑯・数字は記録から自動</small></h2></div>'+
    (MRF.some(([k]) => x[k]) ? '' : '<div class="card"><button class="btn pri" onclick="mrFillFull()">📥 記録から下書きを入れる</button></div>')+
    MRF.map(([k, n]) => '<div class="card"><b style="font-size:16px;color:var(--navy);">'+n+'</b>'+ta(k, "", 70)+(/（ここに書く）/.test(x[k] || "") ? '<div class="sTip" style="color:#b45309;">⚠ 「（ここに書く）」のところを書いてください</div>' : '')+'</div>').join("")+
    '<div class="sHd"><h2>④ アウトプット一覧（決めたこと）<small>社長と話して決めたことを書く</small></h2></div>'+
    MRO.map(([k, n]) => '<div class="card"><b style="font-size:16px;color:var(--navy);">'+n+'</b>'+ta(k, "", 70)+'</div>').join("")+
    '<div class="sHd"><h2>② 記録（EMS-C-05）<small>社長と話したあとに書く</small></h2></div>'+
    '<div class="card"><label>実施日</label><input type="date" id="me_date" value="'+v("date")+'" onchange="mrEd.date=this.value" style="max-width:220px;"></div>'+
    ['改善の機会', '変更の必要性'].map((t, i) => '<div class="card"><b style="font-size:16px;color:var(--navy);">'+t+'</b>'+MR05.map(([s, n]) => { const k = (i ? "chg" : "kai")+s;
      return '<div style="margin-top:10px;"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><span style="min-width:150px;font-weight:700;">'+n+'</span>'+yn(k)+'</div>'+ta(k+"Tx", "内容（無でも、気づいたことがあれば書く）", 60)+'</div>'; }).join("")+'</div>').join("")+
    '<div class="card"><b style="font-size:16px;color:var(--navy);">総評</b><div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">'+[["1","環境マネジメントシステムは適切、妥当、有効に機能している"],["2","環境マネジメントシステムは、適切、妥当、有効に機能していない"]].map(([k, t]) => '<label style="display:flex;gap:8px;align-items:center;font-weight:normal;font-size:15px;"><input type="radio" name="meSo" style="width:22px;height:22px;"'+(x.c5so === k ? ' checked' : '')+' onchange="mrEd.c5so=\''+k+'\'">'+k+'. '+t+'</label>').join("")+'</div>'+
      '<label style="margin-top:10px;">コメント</label>'+ta("c5cmt", "", 60)+'</div>'+
    '<div class="card"><b style="font-size:16px;color:var(--navy);">社長の指示に対する対応結果</b><div class="sTip">改善の機会・変更の必要性が「有」のとき書きます</div>'+MR05.map(([s, n]) => '<label style="margin-top:8px;">'+n+'</label>'+ta("res"+s, "", 60)).join("")+
      '<label style="margin-top:8px;">報告日</label><input type="date" id="me_c5rep" value="'+v("c5rep")+'" onchange="mrEd.c5rep=this.value" style="max-width:220px;"></div>'+
    '<div class="sBtns" style="margin:14px 0 40px;"><button class="btn pri" style="padding:13px 22px;font-size:16px;" onclick="mrEdSave()">保存する</button><button class="btn" onclick="mrEdPrint(\'04\')">🖨️ 報告書（C-04）を印刷</button><button class="btn" onclick="mrEdPrint(\'05\')">🖨️ 記録（C-05）を印刷</button><button class="btn" onclick="mrEdPrint(\'full\')">🖨️ 報告書（前回の形）を印刷</button><button class="btn" onclick="mrEdPrint(\'out\')">🖨️ アウトプット一覧を印刷</button></div></div>';
}
function mrEdClose(){ const el = document.getElementById("mrEd"); if (el) el.remove(); mrEd = null; }
async function mrEdSave(){
  const x = mrEd, fy = x.mrFy, id = x.id || "review_mr_"+fy, TS = firebase.firestore.FieldValue.serverTimestamp();
  const keep = {}; MR04.forEach(([k]) => keep[k] = x[k] || ""); ["c4date","c4by","date","c5so","c5cmt","c5rep"].forEach(k => keep[k] = x[k] || "");
  MRF.concat(MRO).forEach(([k]) => keep[k] = x[k] || "");   // 版 12/11-12
  MR05.forEach(([s]) => { ["kai","chg"].forEach(p => { keep[p+s] = x[p+s] || ""; keep[p+s+"Tx"] = x[p+s+"Tx"] || ""; }); keep["res"+s] = x["res"+s] || ""; });
  const dec = MR05.map(([s, n]) => [x["kai"+s] === "有" && "改善の機会（"+n+"）："+(x["kai"+s+"Tx"] || ""), x["chg"+s] === "有" && "変更の必要性（"+n+"）："+(x["chg"+s+"Tx"] || ""), x["res"+s] && "対応結果（"+n+"）："+x["res"+s]].filter(Boolean).join("\n")).filter(Boolean).join("\n");
  try { await db.collection(ISO_REG_COL).doc(id).set({ ...keep, reg:"review", draft:false, mrFy:fy, date: x.date || x.c4date || today(), members: x.members || "代表取締役、環境管理責任者",
      report: MR04.map(([k, n]) => "【"+n+"】\n"+(x[k] || "")).join("\n"), decision: dec || x.decision || "", evaluation: x.c5so === "1" ? "有効" : x.c5so === "2" ? "改善が必要" : (x.evaluation || ""), updatedAt:TS, createdMs: x.createdMs || Date.now() }, { merge:true });
    mrEd.id = id; delete mrEd._auto; toast("保存しました"); mrEdRender();
  } catch(e){ toast("保存できませんでした: "+e.message); }
}
function mrEdPrint(which){
  const x = mrEd, e = s => esc(s || ""), dj = s => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[1]+"年"+Number(m[2])+"月"+Number(m[3])+"日" : "　　年　　月　　日"; };
  const B = "border:1px solid #000;padding:5px 6px;vertical-align:top;", sh = "background:#f2f2f2;text-align:center;";
  const p04 = '<div class="pg"><div style="text-align:center;font-size:17pt;font-weight:bold;letter-spacing:.1em;">マネジメントレビュー報告書</div><div style="text-align:center;margin:4px 0 10px;">'+(x.mrFy ? x.mrFy+'年8月〜'+(x.mrFy+1)+'年7月' : '年　月〜　年　月')+'</div>'+
    '<table><tr><th style="'+B+sh+'width:30%">報　告　日</th><th style="'+B+sh+'width:30%">提　出　先</th><th style="'+B+sh+'">作成・報告者</th></tr><tr><td style="'+B+'text-align:center;height:2.4em;">'+dj(x.c4date)+'</td><td style="'+B+'text-align:center;">社　　長</td><td style="'+B+'text-align:center;">'+e(x.c4by || "環境管理責任者")+'　　㊞</td></tr></table>'+
    '<table style="margin-top:8px;"><tr><th style="'+B+sh+'width:14%">項目</th><th style="'+B+sh+'width:28%">情報源（資料）</th><th style="'+B+sh+'">ま　と　め</th></tr>'+
    MR04.map(([k, n, src]) => '<tr><td style="'+B+'font-weight:bold;">'+e(n)+'</td><td style="'+B+'font-size:9.5pt;white-space:pre-wrap;">'+e(src)+'</td><td style="'+B+'white-space:pre-wrap;height:7.5em;">'+e(x[k])+'</td></tr>').join("")+'</table>'+
    '<div style="font-size:9.5pt;margin-top:8px;">※ 環境管理責任者は、定期又は臨時のマネジメントレビューにあたって上表の情報を収集、分析し必要書類を添付して社長に提出する。</div><div style="text-align:right;font-size:9.5pt;margin-top:14px;">【マネジメントレビュー報告書　EMS-C-04】</div></div>';
  const yn = k => (x[k] === "有" ? "<b>（有）</b>・無" : x[k] === "無" ? "有・<b>（無）</b>" : "有・無");
  const p05 = '<div class="pg"><div style="text-align:center;font-size:17pt;font-weight:bold;letter-spacing:.1em;margin-bottom:8px;">マネジメントレビュー記録</div>'+
    '<table style="width:55%;margin-left:auto;"><tr><th style="'+B+sh+'">実施日</th><td style="'+B+'text-align:center;" colspan="2">'+dj(x.date)+'</td></tr><tr><th style="'+B+sh+'">社長</th><th style="'+B+sh+'" colspan="2">環境管理責任者</th></tr><tr><td style="'+B+'height:3em;"></td><td style="'+B+'" colspan="2"></td></tr></table>'+
    '<table style="margin-top:10px;"><tr><th style="'+B+sh+'" colspan="2">区　分</th>'+MR05.map(([, n]) => '<th style="'+B+sh+'width:27%">'+n+'</th>').join("")+'</tr>'+
    [["kai","改善の機会"],["chg","変更の必要性"]].map(([p, t]) => '<tr><td style="'+B+'width:6%;text-align:center;" rowspan="2">'+t+'</td><td style="'+B+'width:7%;text-align:center;">有 無</td>'+MR05.map(([s]) => '<td style="'+B+'text-align:center;">'+yn(p+s)+'</td>').join("")+'</tr><tr><td style="'+B+'text-align:center;">内 容</td>'+MR05.map(([s]) => '<td style="'+B+'white-space:pre-wrap;height:6em;font-size:9.5pt;">'+e(x[p+s+"Tx"])+'</td>').join("")+'</tr>').join("")+
    '<tr><td style="'+B+'text-align:center;" colspan="2">総 評</td><td style="'+B+'" colspan="3">'+(x.c5so === "1" ? "<b>①</b>" : "1.")+' 環境マネジメントシステムは適切、妥当、有効に機能している<br>'+(x.c5so === "2" ? "<b>②</b>" : "2.")+' 環境マネジメントシステムは、適切、妥当、有効に機能していない</td></tr>'+
    '<tr><td style="'+B+'text-align:center;" colspan="2">コメント</td><td style="'+B+'white-space:pre-wrap;height:4em;" colspan="3">'+e(x.c5cmt)+'</td></tr></table>'+
    '<div style="margin:10px 0 4px;">改善の機会 または 変更の必要性「有」の場合は以下も使用する</div><table><tr><th style="'+B+sh+'width:13%"></th>'+MR05.map(([, n]) => '<th style="'+B+sh+'">'+n+'</th>').join("")+'</tr><tr><td style="'+B+'text-align:center;">社長の指示に対する対応結果</td>'+MR05.map(([s]) => '<td style="'+B+'white-space:pre-wrap;height:9em;font-size:9.5pt;">'+e(x["res"+s])+'</td>').join("")+'</tr></table>'+
    '<table style="width:55%;margin:10px 0 0 auto;"><tr><th style="'+B+sh+'">報告日</th><td style="'+B+'text-align:center;" colspan="2">'+dj(x.c5rep)+'</td></tr><tr><th style="'+B+sh+'">社長</th><th style="'+B+sh+'" colspan="2">環境管理責任者</th></tr><tr><td style="'+B+'height:3em;"></td><td style="'+B+'" colspan="2"></td></tr></table>'+
    '<div style="text-align:right;font-size:9.5pt;margin-top:10px;">【マネジメントレビュー記録　EMS-C-05】</div></div>';
  const fyT = x.mrFy ? x.mrFy+"-"+(x.mrFy+1) : "";
  const pFull = '<div class="pg"><div style="text-align:center;font-size:16pt;font-weight:bold;">マネジメントレビュー報告書　'+fyT+'</div><table style="width:60%;margin:8px 0 10px auto;"><tr><th style="'+B+sh+'">文書番号</th><td style="'+B+'">EMS-C-04</td></tr><tr><th style="'+B+sh+'">作成日</th><td style="'+B+'">'+dj(x.c4date)+'</td></tr><tr><th style="'+B+sh+'">承認者</th><td style="'+B+'">社　長</td></tr><tr><th style="'+B+sh+'">作成者</th><td style="'+B+'">'+e(x.c4by || "環境管理責任者")+'</td></tr></table>'+
    MRF.map(([k, n]) => '<div style="font-weight:bold;margin:9px 0 3px;">'+e(n)+'</div><div style="white-space:pre-wrap;line-height:1.6;padding-left:1em;">'+e(x[k])+'</div>').join("")+'</div>';
  const pOut = '<div class="pg"><div style="text-align:center;font-size:16pt;font-weight:bold;margin-bottom:10px;">'+fyT+'　マネジメントレビュー アウトプット一覧</div>'+
    MRO.map(([k, n]) => '<div style="font-weight:bold;margin:10px 0 3px;border-bottom:1px solid #000;">■ '+e(n.replace(/^\d\. /, ""))+'</div><div style="white-space:pre-wrap;line-height:1.7;">'+e(x[k])+'</div>').join("")+'</div>';
  const w = window.open("", "_blank"); if (!w){ toast("ポップアップを許可してください"); return; }
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>EMS-C-'+which+'</title><style>@page{size:A4 portrait;margin:14mm 12mm;} body{font-family:"Yu Mincho","Hiragino Mincho ProN",serif;font-size:10.5pt;color:#000;margin:0;} table{border-collapse:collapse;width:100%;} .pg{page-break-after:always;}</style></head><body>'+(which === "04" ? p04 : which === "full" ? pFull : which === "out" ? pOut : p05)+'<script>setTimeout(()=>print(),400)<\/script></body></html>');
  w.document.close();
}

/* =====================================================================
   版 12/30-1：社長に送って、承認をもらう（mr.html）。
   ①「社長に送る」…1年分の記録から報告の数字（snap）と報告書の下書きを作って、review_mr_{年度} に入れる。提出期限は14日後。メールを作る
   ② 社長が mr.html で選んで承認すると、同じ1件に評価・指示・C-05の欄が自動で入る（mrAns・mrOk）
   ③ ここに「承認待ち／承認済み」を出す。期限をすぎたら赤。催促のメール・もう一度送る・記録のPDF
   ===================================================================== */
const MR_URL = "https://rie4649.github.io/iso-kanri/mr.html";
const mrDoc = fy => rows.find(r => r.reg === "review" && (r.id === "review_mr_" + fy || r.mrFy === fy));
const mrFdj = s => { const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[1] + "年" + Number(m[2]) + "月" + Number(m[3]) + "日" : ""; };
const mrAdd = (s, n) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function mrLink(fy, x){ return MR_URL + "?fy=" + fy + "&k=" + encodeURIComponent(x.mrSend.token); }
function mrMail(fy, x, again){
  const due = x.mrSend.due, sub = (again ? "【再送】" : "") + "マネジメントレビュー " + fy + "年度　ご確認のお願い（期限 " + mrFdj(due) + "）";
  const body = "社長\n\n" + fy + "年度（" + fy + "年8月〜" + (fy + 1) + "年7月）のマネジメントレビューの資料ができました。\n下のリンクを開いて、①報告を読む ②評価と指示を選ぶ ③承認する、の順に進めてください（5分ほどです）。\n\n" +
    mrLink(fy, x) + "\n\n提出期限：" + mrFdj(due) + "\n\n環境管理責任者";
  location.href = "mailto:?subject=" + encodeURIComponent(sub) + "&body=" + encodeURIComponent(body);
}
/* ===== 版 12/30-6：マネジメントレビューの画面（案B：流れ・社長が選ぶもの・記録とPDF の3つのタブ）=====
   ・送信リンクをコピー：押した瞬間にリンクを作ってコピーし、そのあとで1年分の記録を集めて保存する（コピーが失敗しないように）
   ・社長の画面を見る（練習）：mr.html?…&try=1 で開く。押しても保存しない
   ・送るのをやめる：mrSend・mrAns を消す（リンクが使えなくなる）
   ・社長が選ぶもの：isoSettings/mrTemplate に1件。送るときに、その時のひな形を mrSend.tpl に写す */
const MR_TPL0 = {
  ev: [["fit", "会社に合っているか", "仕事・会社の大きさに合っている"], ["enough", "足りているか", "決まり・記録・人で足りている"], ["effect", "効果が出ているか", "目標・CO₂・苦情などで結果が出ている"]],
  dec: [
    ["d1", "① 改善すること", ["CO₂をさらに減らす（車の使い方・省エネ）", "分別・リサイクルを進める（ブリケット化率を上げる）", "事故・苦情・油もれを減らす", "構内の整理整頓（5S・クリーン度）", "地域の美化・貢献を増やす"]],
    ["d2", "② 決まり・しくみ", ["今のままでよい", "環境方針を見直す", "環境目標を見直す", "環境側面・リスクを見直す", "手順書・決まりを直す"]],
    ["d3", "③ 人・設備・お金", ["今のままでよい", "教育・訓練を増やす", "資格を取らせる", "設備を入れる・入れ替える（低燃費の車・省エネ機器）", "予算をとる"]],
    ["d4", "④ 法令・外とのかかわり", ["法改正に合わせて対応する", "委託先・取引先の確認を強める", "緊急事態の備え（訓練・資材）を強める", "気候変動（豪雨・暑さ）への備えをする", "お客さま・地域への発信を増やす"]],
    ["d5", "⑤ 届かなかった目標への処置", ["やり方を変えて続ける", "目標を見直す", "担当・期限を決め直す"]],
    ["d6", "⑥ ふだんの仕事とのつながり", ["ふだんの仕事の中でISOの記録が取れるようにする", "会議・朝礼で環境の話をする"]],
    ["d7", "⑦ 会社の進む方向", ["これからの仕事に合わせて、環境目標を考える", "CO₂を減らす取り組みを、会社の大きな目標にする", "リサイクル・資源の循環（都市鉱山）の仕事を広げる", "環境の取り組みを、お客さまへの説明・営業に生かす", "お客さまの環境の困りごと（分別・報告）を手伝う", "地域とのつながり（上田市・美化活動）を深める", "人を育てて、安全で働きやすい職場にする", "次の審査（2026年版への移行）に向けて準備する"]]
  ] };
const MR_LATE0 = { 2025: "ISO管理のアプリの製作が間に合わなかった。今後のために時間をかけて作ったため（まだ作り上げていない）" };
let mrTab = 0, mrHubFy = 0, mrTpl = null, mrTplAsk = false, mrLastLink = "";
function mrTplNow(){ return mrTpl || MR_TPL0; }
function mrTplLoad(){ if (mrTplAsk) return; mrTplAsk = true;   /* 1件だけ読む（開いたときに1回） */
  db.collection("isoSettings").doc("mrTemplate").get().then(d => { const v = d.exists ? d.data() : null; mrTpl = v && v.dec ? { ev: JSON.parse(v.ev), dec: JSON.parse(v.dec) } : null; if (typeof render === "function") render(); }).catch(() => {}); }
async function mrTplSave(t){ mrTpl = t; render(); try { await db.collection("isoSettings").doc("mrTemplate").set({ ev: JSON.stringify(t.ev), dec: JSON.stringify(t.dec), at: today() }); toast("ひな形を保存しました"); } catch(e){ toast("保存できませんでした: " + e.message); } }
const mrCopyT = () => JSON.parse(JSON.stringify(mrTplNow()));
function mrChipEd(kind, a, b){ const t = mrCopyT(), L = kind === "ev" ? t.ev : t.dec[a][2], cur = kind === "ev" ? L[b][1] : L[b];
  const v = prompt("言葉を直してください", cur); if (v == null || !v.trim() || v.trim() === cur) return;
  if (kind === "ev") L[b][1] = v.trim(); else L[b] = v.trim(); mrTplSave(t); }
function mrChipDel(kind, a, b){ const t = mrCopyT(), L = kind === "ev" ? t.ev : t.dec[a][2], nm = kind === "ev" ? L[b][1] : L[b];
  if (L.length <= 1){ toast("最後の1つは消せません"); return; } if (!confirm("「" + nm + "」を消しますか？")) return; L.splice(b, 1); mrTplSave(t); }
function mrChipAdd(kind, a){ const v = prompt("足す言葉を入れてください", ""); if (!v || !v.trim()) return; const t = mrCopyT();
  if (kind === "ev") t.ev.push(["e" + Date.now().toString(36), v.trim(), ""]); else t.dec[a][2].push(v.trim()); mrTplSave(t); }
function mrTplReset(){ if (!confirm("社長が選ぶものを、はじめの形にもどしますか？")) return; mrTplSave(JSON.parse(JSON.stringify(MR_TPL0))); }
/* コピー：押した瞬間に行う（あとで待つと、スマホではコピーできないことがある） */
function mrClip(t){
  let ok = false;
  try { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;"; document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand("copy"); ta.remove(); } catch(e){}
  try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).catch(() => {}); ok = ok || !!(navigator.clipboard && window.isSecureContext); } catch(e){}
  return ok;
}
async function mrPrep(fy, tk){   /* 1年分の記録から報告の数字と報告書の下書きを作って、review_mr_{年度} に入れる */
  const x0 = mrDoc(fy);
  const d = await mrCollect(fy), id = (x0 && x0.id) || "review_mr_" + fy, x = { ...(x0 || {}) };
  const f = mrFull(d), o = mrOut(d), dr = mrDraft(d);
  const add = {}; MR04.forEach(([k]) => { if (!x[k]) add[k] = dr[k]; }); MRF.forEach(([k]) => { if (!x[k]) add[k] = f[k]; }); if (!x0 || !x0.mrOk) MRO.forEach(([k]) => { if (!x[k]) add[k] = o[k]; });
  const objOk = d.objectives.filter(z => /達成/.test(z.status) && !/未達/.test(z.status)).length, objNg = d.objectives.filter(z => /未達/.test(z.status)).length;
  const snap = { co2: d.co2, co2P: d.co2P, objN: d.objectives.length, objOk, objNg, legalN: d.legal.n, legalOk: d.legal.ok, legalNa: d.legal.na, legalNg: d.legal.ng.length,
    audits: d.audits.length, fixes: d.fixes.length, fixDone: d.fixes.filter(z => z.status === "done" || z.status === "完了").length, complaints: d.complaints.length, ext: d.ext.length,
    changes: d.changes.length, risksHigh: d.risksHigh.length };
  const now = today(), rep = MR04.map(([k, n]) => "【" + n + "】\n" + ((add[k] != null ? add[k] : x[k]) || "")).join("\n");
  const send = { at: now, due: mrAdd(now, 14), token: tk, snap, n: ((x0 && x0.mrSend && x0.mrSend.n) || 0) + 1, tpl: { ev: JSON.stringify(mrTplNow().ev), dec: JSON.stringify(mrTplNow().dec) } };
  const upd = { ...add, reg: "review", draft: false, mrFy: fy, mrSend: send, report: rep, c4date: x.c4date || now, c4by: x.c4by || "環境管理責任者", updatedAt: firebase.firestore.FieldValue.serverTimestamp(), createdMs: x.createdMs || Date.now() };
  if (!x.lateWhy && MR_LATE0[fy] && mrLate(fy)) upd.lateWhy = MR_LATE0[fy];
  await db.collection(ISO_REG_COL).doc(id).set(upd, { merge: true });
  return send;
}
const mrNewTk = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const mrLate = fy => today() > (fy + 1) + "-08-31";   /* 年度が終わった次の月（8月）までに行う */
async function mrCopy(fy){
  const x = mrDoc(fy);
  if (x && x.mrSend){ const L = mrLink(fy, x); mrLastLink = L; const ok = mrClip(L); render(); toast(ok ? "リンクをコピーしました。メールやラインにはりつけて、社長に送ってください" : "下のリンクを長押しして、コピーしてください"); return; }
  const tk = mrNewTk(), L = MR_URL + "?fy=" + fy + "&k=" + encodeURIComponent(tk); mrLastLink = L;
  const ok = mrClip(L);
  toast(ok ? "リンクをコピーしました。いま1年分の記録を集めています…" : "1年分の記録を集めています…");
  try { await mrPrep(fy, tk); toast(ok ? "準備ができました。コピーしたリンクを、社長に送ってください" : "準備ができました。下のリンクを長押しして、コピーしてください"); }
  catch(e){ console.error(e); mrLastLink = ""; toast("準備できませんでした: " + e.message); }
}
async function mrTry(fy){   /* 練習：まだ送っていなければ準備だけして、保存しない社長の画面を開く */
  const w = window.open("", "_blank");
  let x = mrDoc(fy);
  try { if (!x || !x.mrSend){ toast("1年分の記録を集めています…"); await mrPrep(fy, mrNewTk()); await new Promise(r => setTimeout(r, 400)); x = mrDoc(fy); }
    const L = MR_URL + "?fy=" + fy + "&k=" + encodeURIComponent(x.mrSend.token) + "&try=1";
    if (w) w.location.href = L; else location.href = L;
  } catch(e){ if (w) w.close(); toast("開けませんでした: " + e.message); }
}
async function mrCancel(fy){
  const x = mrDoc(fy); if (!x || !x.mrSend){ toast("まだ送っていません"); return; }
  const msg = x.mrOk ? fy + "年度は、もう社長の承認があります。\n取り消すと、承認と社長が選んだ内容が消えます。取り消しますか？" : "送るのをやめますか？\n社長に渡したリンクは使えなくなります（練習のあとにも押します）";
  if (!confirm(msg)) return;
  const D = firebase.firestore.FieldValue.delete();
  try { await db.collection(ISO_REG_COL).doc(x.id).set({ mrSend: D, mrAns: D, mrOk: D, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }); mrLastLink = ""; toast("やめました。もう一度送るときは、送信リンクをコピーから"); }
  catch(e){ toast("できませんでした: " + e.message); }
}
async function mrLateEd(fy){
  const x = mrDoc(fy), v = prompt("遅れた理由（記録に残ります）", (x && x.lateWhy) || MR_LATE0[fy] || ""); if (v == null) return;
  try { await db.collection(ISO_REG_COL).doc((x && x.id) || "review_mr_" + fy).set(x ? { lateWhy: v.trim() } : { reg: "review", draft: true, mrFy: fy, lateWhy: v.trim(), createdMs: Date.now() }, { merge: true }); toast("保存しました"); }
  catch(e){ toast("保存できませんでした: " + e.message); }
}
async function mrPrintRec(fy){ const x = mrDoc(fy); await openMrEd(fy, x && x.id); if (mrEd) mrEdPrint("05"); }
function mrFig(st){   /* スタックの図と同じ形：左にインプット、まん中に主役、右にアウトプット。進んだ線が光る */
  const N = [["in", 120, "1年の記録", "自動で集める"], ["c", 440, "社長の画面", "読む・選ぶ・承認"], ["o", 760, "ISO管理に反映", "評価・指示が入る"]];
  const S = { in: "done", c: st === "done" ? "done" : "now", o: st === "done" ? "done" : "no" };
  const ln = (x1, x2, on) => '<line x1="' + x1 + '" y1="100" x2="' + x2 + '" y2="100" stroke="' + (on ? "#2563eb" : "#cbd5e1") + '" stroke-width="' + (on ? 2 : 1) + '"/>' + (on ? '<circle r="4" fill="#2563eb"><animateMotion dur="1.6s" repeatCount="indefinite" path="M' + x1 + ',100 L' + x2 + ',100"/></circle>' : '');
  let h = '<svg viewBox="0 0 880 200" style="width:100%;display:block;"><defs><filter id="mrGw"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#2563eb" flood-opacity=".5"/></filter></defs>' +
    ln(200, 340, st !== "prep") + ln(540, 680, st === "done") + '<line x1="760" y1="142" x2="760" y2="160" stroke="#cbd5e1"/>';
  N.forEach(([k, x, t, u]) => { const s = S[k], big = k === "c", w = big ? 200 : 160, hh = big ? 110 : 84, col = s === "done" ? "#16a34a" : s === "no" ? "#cbd5e1" : "#2563eb";
    h += '<g' + (s === "now" ? ' filter="url(#mrGw)"' : '') + '><rect x="' + (x - w / 2) + '" y="' + (100 - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="14" fill="#fff" stroke="' + col + '" stroke-width="' + (big ? 2 : 1.2) + '"/></g>' +
      '<text x="' + x + '" y="' + (big ? 95 : 96) + '" text-anchor="middle" font-size="' + (big ? 20 : 16) + '" font-weight="800" fill="#0f172a">' + t + '</text><text x="' + x + '" y="' + (big ? 120 : 118) + '" text-anchor="middle" font-size="13" fill="#64748b">' + u + '</text>';
    if (s === "done") h += '<text x="' + (x + w / 2 - 16) + '" y="' + (100 - hh / 2 + 20) + '" font-size="15" fill="#16a34a" font-weight="800">✓</text>';
    if (s === "now") h += '<rect x="' + (x - 30) + '" y="' + (100 - hh / 2 - 12) + '" width="60" height="22" rx="11" fill="#2563eb"/><text x="' + x + '" y="' + (100 - hh / 2 + 4) + '" text-anchor="middle" font-size="12" fill="#fff" font-weight="800">いま</text>'; });
  return h + '<text x="760" y="180" text-anchor="middle" font-size="13" fill="#64748b">完成図 9.3 がはまる・PDF</text>' +
    '<text x="270" y="88" text-anchor="middle" font-size="12" fill="' + (st !== "prep" ? "#2563eb" : "#94a3b8") + '">リンクを送る</text><text x="610" y="88" text-anchor="middle" font-size="12" fill="' + (st === "done" ? "#2563eb" : "#94a3b8") + '">承認ボタン</text></svg>';
}
function mrHub(def){
  mrTplLoad();
  const fyNow = ycFy(); if (!mrHubFy) mrHubFy = def; const fy = mrHubFy;
  const x = mrDoc(fy), s = x && !x.draft && x.mrSend, ok = x && x.mrOk, st = ok ? "done" : s ? "wait" : "prep";
  const yrs = []; for (let y = fyNow; y >= Math.min(2024, fy); y--) yrs.push(y);
  const tb = ["流れ", "社長が選ぶもの（ひな形）", "記録・PDF"];
  let h = '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:4px;"><b style="font-size:21px;color:var(--navy);">👔 マネジメントレビュー</b>' +
    '<select style="width:auto;max-width:100%;font:inherit;font-size:16px;font-weight:800;border:1px solid #1e3a5f;border-radius:8px;padding:6px 10px;color:#1e3a5f;background:#fff;" onchange="mrHubFy=Number(this.value);mrLastLink=\'\';render()">' +
    yrs.map(y => '<option value="' + y + '"' + (y === fy ? ' selected' : '') + '>' + y + '年度（' + y + '年8月〜' + (y + 1) + '年7月）</option>').join("") + '</select></div>' +
    '<div style="display:flex;border-bottom:1px solid #e2e8f0;margin:8px 0 0;overflow-x:auto;">' + tb.map((t, i) => '<button onclick="mrTab=' + i + ';render()" style="border:none;background:none;font:inherit;font-weight:800;font-size:15px;padding:10px 16px;cursor:pointer;white-space:nowrap;color:' + (i === mrTab ? '#1e3a5f' : '#64748b') + ';border-bottom:3px solid ' + (i === mrTab ? '#1e3a5f' : 'transparent') + ';">' + t + '</button>').join("") + '</div>';
  const bt = (t, f, css) => '<button class="btn" style="padding:12px 14px;font-size:15px;font-weight:700;' + (css || '') + '" onclick="' + f + '">' + t + '</button>';
  if (mrTab === 0){
    const link = s ? mrLink(fy, x) : mrLastLink, left = s ? Math.ceil((new Date(s.due + "T23:59:59") - new Date()) / 86400000) : 0, late = mrLate(fy);
    h += '<div class="card">' + mrFig(st);
    if (ok) h += '<div style="text-align:center;font-size:17px;font-weight:800;color:#166534;margin:8px 0 4px;">✓ ' + fy + '年度　社長の承認済み（' + mrFdj(ok.at) + '）</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;"><a class="btn pri" style="flex:1;text-align:center;font-size:17px;padding:14px;text-decoration:none;" href="kansei.html?fy=' + fy + '&mr=1">🧩 完成図で見る</a>' + bt("🖨 記録をPDFで保存", "mrPrintRec(" + fy + ")", "flex:1;") + '</div>';
    else h += '<button class="btn pri" style="display:block;width:100%;font-size:19px;padding:16px;margin-top:8px;" onclick="mrCopy(' + fy + ')">🔗 マネジメントレビュー送信リンクをコピー</button>' +
      (link ? '<input readonly value="' + esc(link) + '" onclick="this.select()" style="display:block;width:100%;margin-top:6px;font-family:monospace;font-size:13px;text-align:center;background:#f8fafc;border:1px dashed #94a3b8;border-radius:8px;padding:9px;color:#334155;">' +
        '<div class="sTip" style="text-align:center;margin-top:2px;">コピーできないときは、リンクの文字を長押しして「コピー」を選びます</div>' : '<div class="sTip" style="text-align:center;margin-top:4px;">押すと、1年分の記録から報告が自動でできて、社長に送るリンクがコピーされます</div>');
    h += '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">' + bt("👀 社長の画面を見る（練習）", "mrTry(" + fy + ")", "flex:1;") +
      (s ? bt(ok ? "✕ 承認を取り消す" : "✕ 送るのをやめる（練習を消す）", "mrCancel(" + fy + ")", "flex:1;color:#b91c1c;border-color:#fecaca;") : '') + '</div>';
    const ft = [];
    if (s && !ok) ft.push('提出期限 ' + mrFdj(s.due) + '（' + (left >= 0 ? 'あと' + left + '日' : '<b style="color:#b91c1c;">期限をすぎています</b>') + '）');
    if (late || (x && x.lateWhy)) ft.push('遅れた理由：' + esc(((x && x.lateWhy) || MR_LATE0[fy] || "まだ書いていません")) + ' <a href="javascript:void 0" onclick="mrLateEd(' + fy + ')" style="color:#1e3a5f;font-weight:700;">直す</a>');
    if (ft.length) h += '<div class="sTip" style="text-align:center;margin-top:10px;line-height:1.8;">' + ft.join('<br>') + '</div>';
    h += '<div class="sTip" style="text-align:center;margin-top:6px;"><a href="show.html#dash&fy=' + fy + '-' + (fy + 1) + '" target="_blank" style="color:#1e3a5f;">📊 ' + fy + '年度のまとめを見る</a></div></div>';
  } else if (mrTab === 1){
    const t = mrTplNow(), chip = (nm, ed, del) => '<span style="display:inline-flex;align-items:center;gap:6px;border:1px solid #cbd5e1;border-radius:999px;padding:6px 12px;font-size:14px;margin:4px 4px 0 0;background:#fff;"><span style="cursor:pointer;" onclick="' + ed + '">' + esc(nm) + '</span><span style="cursor:pointer;color:#94a3b8;padding:0 2px;" onclick="' + del + '">✕</span></span>',
      plus = f => '<span style="display:inline-block;border:1px dashed #1e3a5f;border-radius:999px;padding:6px 12px;font-size:14px;margin:4px 4px 0 0;color:#1e3a5f;font-weight:700;cursor:pointer;" onclick="' + f + '">＋ 足す</span>',
      sub = tx => '<div style="font-weight:800;font-size:15px;margin:14px 0 2px;color:#1e3a5f;">' + esc(tx) + '</div>';
    h += '<div class="card"><div class="sTip">札を押すと言葉を直せます。✕で消す、＋で足す。直したものは、次に社長へ送るときから使われます。</div>' +
      sub("評価（A よい・B 少し直す・C 大きく直す）") + t.ev.map((e, i) => chip(e[1], "mrChipEd('ev',0," + i + ")", "mrChipDel('ev',0," + i + ")")).join("") + plus("mrChipAdd('ev',0)") +
      t.dec.map((d, a) => sub(d[1]) + d[2].map((nm, i) => chip(nm, "mrChipEd('dec'," + a + "," + i + ")", "mrChipDel('dec'," + a + "," + i + ")")).join("") + plus("mrChipAdd('dec'," + a + ")")).join("") +
      '<div class="sTip" style="margin-top:8px;">「今のままでよい」を選ぶと、同じ段のほかは外れます。⑤は、届かなかった目標があるときだけ社長の画面に出ます。</div>' +
      '<div style="margin-top:12px;">' + bt("↺ はじめの形にもどす", "mrTplReset()", "padding:8px 12px;font-size:14px;") + '</div></div>';
  } else {
    if (ok){ const a = x.mrAns || {}, ev = (s && s.tpl && s.tpl.ev) ? JSON.parse(s.tpl.ev) : MR_TPL0.ev;
      h += '<div class="card" style="border:2px solid #16a34a;background:#f0fdf4;"><b style="font-size:17px;color:#166534;">✓ ' + fy + '年度　社長の承認済み（' + mrFdj(ok.at) + '）</b>' +
        '<div style="font-size:14.5px;line-height:1.8;margin:4px 0;">評価：' + esc(ev.map(e => e[1].replace(/か$/, "") + " " + ((a.ev || {})[e[0]] || "—")).join("・")) + '<br>指示：' + esc(x.decision || "") + (x.lateWhy ? '<br>遅れた理由：' + esc(x.lateWhy) : '') + '</div>' +
        '<div class="sBtns" style="margin:6px 0 0;">' + bt("🖨 記録をPDFで保存", "mrPrintRec(" + fy + ")", "background:#1e3a5f;color:#fff;border-color:#1e3a5f;") +
        '<a class="btn" style="padding:12px 14px;font-size:15px;" href="show.html#dash&fy=' + fy + '-' + (fy + 1) + '" target="_blank">📊 ' + fy + '年度のまとめ</a><a class="btn" style="padding:12px 14px;font-size:15px;" href="kansei.html?fy=' + fy + '&mr=1">🧩 完成図で見る</a></div></div>'; }
    else h += '<div class="card"><div class="sTip">' + fy + '年度は、まだ社長の承認がありません。承認されると、ここに評価と指示が出て、PDFで保存できます。</div></div>';
    const L = rows.filter(r => r.reg === "review" && !r.draft).sort((p, q) => (Number(q.mrFy) || 0) - (Number(p.mrFy) || 0) || String(q.date || "").localeCompare(String(p.date || "")));
    h += '<div class="card"><b style="color:var(--navy);">これまでの記録</b>' + (L.length ? L.map(r => '<div style="display:flex;align-items:center;gap:10px;border-bottom:1px solid #e2e8f0;padding:8px 0;flex-wrap:wrap;"><span style="flex:1;min-width:120px;font-weight:700;">' + (r.mrFy ? r.mrFy + '年度' : esc(mrFdj(r.date)) + ' 実施') + '</span><span class="sTip" style="margin:0;">' +
      (r.mrOk ? '承認 ' + mrFdj(r.mrOk.at) : r.mrSend ? '社長の承認待ち' : r.date ? mrFdj(r.date) + ' 実施' : '') + '</span><button class="btn" style="padding:7px 12px;font-size:14px;" onclick="openMrEd(' + (r.mrFy || 0) + ',\'' + r.id + '\')">開く・PDF</button></div>').join("") : '<div class="sTip">まだありません</div>') + '</div>';
  }
  return h;
}
function mrShachoCard(fy){ return mrHub(fy); }
