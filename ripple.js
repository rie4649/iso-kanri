/* 版 12/30-1：変えたら、ここも確認（つながりの自動判定）。imozuru.html とホームの「やること」で同じものを使う
   ・変更管理記録（isoRegisters の reg:"changes"）の1件ごとに、つながりのありそうな手順書・EMS文書・台帳の行を探す
   ・3つに分ける
       auto … アプリが自分で直したもの（廃止にした手順書）と、この変更の「直した書類」にもう書いてあるもの → 自動で「直した」にする
       need … 名前が出てくる、または大事な言葉が2つ以上同じ → 人が確かめる（ホームの「やること」に1件ずつ出る）
       low  … 「保管」「処分」など、よく出る言葉が同じだけ → たぶん不要（まとめて1回押す）
   ・結果は変更の行に書く：ripple（確かめた結果）・ripplePend（人が確かめるもの）・rippleLow（たぶん不要）・rippleScan（調べた版） */
(function(){
  const VER = "12/30-1";
  const WORDS = ["フロン","エアコン","冷媒","油","オイル","漏れ","漏え","騒音","振動","水質","排水","分離槽","圧縮機","プレス","破砕","切断","ガス切断","酸素","アセチレン",
    "フォークリフト","クレーン","重機","ユンボ","車両","トラック","軽油","燃料","タイヤ","バッテリー","消火","火災","地震","緊急","マニフェスト","産業廃棄物","廃プラ","プラスチック",
    "金属","銅","非鉄","ダライ","ブリケット","粉","許可","届出","教育","訓練","分別","保管","積替","PCB","石綿","スレート","電気","ガス","水道","照明","紙","目標","顧客","苦情",
    "近隣","清掃","雨","粉じん","飛散","運搬","収集","委託","処分","契約","点検","校正","測定","組織","担当","役割","資格","方針"];
  /* よく出る言葉（これだけが同じなら「たぶん不要」） */
  const COMMON = ["保管","処分","運搬","収集","委託","契約","点検","教育","訓練","担当","組織","役割","目標","紙","電気","ガス","水道","雨","許可","届出","測定","方針","清掃","車両","金属"];
  const REG_KEYS = ["issues","parties","roles","aspects","sigAspects","risks","objectives","legal","vendors","monitoring","emergency","routes","calib","trainPlan","contractors","spillKit"];
  const KIND_FIX = { "法改正":["legal"], "組織":["roles","trainPlan"], "設備":["aspects","calib","monitoring"], "新規事業":["aspects","risks","legal"] };
  const RNAME = { issues:"課題", parties:"利害関係者の要求", roles:"責任と権限", aspects:"環境側面", sigAspects:"著しい環境側面", risks:"リスクと機会", objectives:"環境目標",
    legal:"法的要求事項特定書", vendors:"外部委託先", monitoring:"監視・測定の計画", emergency:"緊急事態", routes:"産業廃棄物の行先経路", calib:"測定機器", trainPlan:"教育訓練の計画", contractors:"構内の協力会社", spillKit:"油漏れの備え" };
  const REGDEF = () => (typeof ISO_REGS !== "undefined" ? ISO_REGS : []);
  const wordsIn = t => WORDS.filter(w => t.indexOf(w) >= 0);
  const textOf = r => Object.entries(r).filter(([k, v]) => typeof v === "string" && !/^(id|reg|recBy|recDate|date|status|fromDoc|update|ripple.*)$/.test(k)).map(([, v]) => v).join(" ");
  const strong = sh => sh.filter(w => !COMMON.includes(w));
  function cand(ch, REGS, MAN, DOCS){
    const t = [ch.content, ch.effect, ch.kind].join(" "), up = String(ch.update || ""), ws = wordsIn(t + " " + up), out = [];
    const regName = k => (REGDEF().find(r => r.key === k) || {}).name || RNAME[k] || k;
    const regTitle = r => { const R = REGDEF().find(x => x.key === r.reg) || {}; return String(r[R.title] || r.law || r.name || r.item || r.content || "").split("\n")[0].slice(0, 60); };
    const lv = (direct, sh) => direct || strong(sh).length >= 1 && sh.length >= 2 ? "need" : "low";
    (MAN || []).forEach(m => {
      const nm = String(m.name || ""), no = String(m.no || ""), all = t + " " + up;
      const direct = (nm.length >= 3 && all.indexOf(nm) >= 0) || (no && new RegExp("手順書\\s*(No\\.?)?\\s*" + no + "(?!\\d)").test(all));
      const sh = wordsIn(nm).filter(w => ws.includes(w));
      if (!direct && !sh.length) return;
      const inUp = (nm.length >= 3 && up.indexOf(nm) >= 0) || (no && new RegExp("手順書\\s*(No\\.?)?\\s*" + no + "(?!\\d)").test(up));
      const c = { key: "m_" + m.id, kind: "手順書", name: "環境手順書 No." + no + " " + nm, go: "index.html#sec=manual", score: direct ? 9 : sh.length };
      if (m.abolished) Object.assign(c, { lv: "auto", why: "廃止にした手順書" });
      else if (inUp) Object.assign(c, { lv: "auto", why: "この変更の「直した書類」に書いてある" });
      else Object.assign(c, { lv: lv(direct, sh), why: direct ? "名前が出てくる" : "「" + sh.join("・") + "」が同じ" });
      out.push(c);
    });
    (DOCS || []).forEach(d => {
      const nm = String(d.name || ""), code = String(d.id || ""), sh = wordsIn(nm).filter(w => ws.includes(w));
      const direct = (nm.length >= 4 && t.indexOf(nm) >= 0) || (code && new RegExp("(EMS-)?" + code.replace(/[-]/g, "\\-") + "(?![\\d-])").test(t));
      const inUp = (nm.length >= 4 && up.indexOf(nm) >= 0) || (code && new RegExp("(EMS-)?" + code.replace(/[-]/g, "\\-") + "(?![\\d-])").test(up));
      if (!direct && !inUp && !sh.length) return;
      const c = { key: "d_" + d.id, kind: "書類", name: "EMS-" + d.id + " " + nm, go: "docs.html", score: (direct || inUp ? 8 : sh.length) - 0.2 };
      if (inUp) Object.assign(c, { lv: "auto", why: "この変更の「直した書類」に書いてある" });
      else Object.assign(c, { lv: lv(direct, sh), why: direct ? "名前が出てくる" : "「" + sh.join("・") + "」が同じ" });
      out.push(c);
    });
    const fix = KIND_FIX[ch.kind] || [];
    REG_KEYS.forEach(k => {
      const rows = (REGS || []).filter(r => r.reg === k && !r.draft), nm = regName(k), inUp = up.indexOf(nm) >= 0;
      const hits = rows.map(r => ({ r, sh: wordsIn(textOf(r)).filter(w => ws.includes(w)) })).filter(x => x.sh.length).sort((a, b) => b.sh.length - a.sh.length);
      if (hits.length) hits.slice(0, 3).forEach(({ r, sh }) => {
        const na = r.naWhy || /非該当|該当なし/.test(String(r.eval || r.status || ""));
        const c = { key: "r_" + r.id, kind: nm, name: nm + "：" + regTitle(r), go: "plan.html#" + k, score: sh.length - 0.4 };
        if (inUp) Object.assign(c, { lv: "auto", why: "この変更の「直した書類」に書いてある" });
        else if (na && strong(sh).length) Object.assign(c, { lv: "auto", why: "この行は「該当なし」にしてある" });
        else Object.assign(c, { lv: lv(false, sh), why: "「" + sh.slice(0, 4).join("・") + "」が同じ" });
        out.push(c);
      });
      else if (fix.includes(k)) out.push({ key: "g_" + k, kind: nm, name: nm + "（表全体）", why: "「" + ch.kind + "」のときは、いつも見る表", go: "plan.html#" + k, score: 0.5, lv: "need" });
    });
    return out.sort((a, b) => b.score - a.score).slice(0, 15);
  }
  /* 今の状態をまとめる（確かめたものは外す） */
  function sum(ch, list){
    const rp = ch.ripple || {}, left = list.filter(x => !rp[x.key]);
    return { left, pend: left.filter(x => x.lv === "need"), low: left.filter(x => x.lv === "low"), auto: left.filter(x => x.lv === "auto") };
  }
  const sig = ch => String(ch.content || "").length + ":" + String(ch.update || "").length + ":" + String(ch.kind || "");
  /* 自動のものを「直した」にして、人が確かめるものを ripplePend に書く。変わったときだけ書く（読み込み・書き込みを増やさない） */
  async function apply(db, ch, list){
    const s = sum(ch, list), rp = { ...(ch.ripple || {}) }, ms = Date.now();
    s.auto.forEach(x => rp[x.key] = { st: "fixed", auto: true, ms, by: "自動", name: x.name, why: x.why });
    const pend = s.pend.map(x => ({ key: x.key, name: x.name, why: x.why, go: x.go }));
    const low = s.low.map(x => ({ key: x.key, name: x.name }));
    const upd = { ripple: rp, ripplePend: pend, rippleLow: low, rippleScan: VER + "|" + sig(ch) };
    if (!pend.length && !low.length && !ch.rippleDone){ upd.rippleDone = true; if (ch.status !== "完了") upd.status = "完了";
      const fixed = Object.values(rp).filter(v => v.st === "fixed").map(v => v.name).filter(Boolean);
      if (!/ここも確認/.test(String(ch.update || ""))) upd.update = (ch.update ? ch.update + "\n" : "") + (fixed.length ? "（変えたら、ここも確認で直した：" + fixed.join("、") + "）" : "（変えたら、ここも確認：つながる書類は変えなくてよかった）"); }
    const same = JSON.stringify([ch.ripplePend || [], ch.rippleLow || [], ch.rippleScan || "", Object.keys(ch.ripple || {}).length]) === JSON.stringify([pend, low, upd.rippleScan, Object.keys(rp).length]);
    if (same) return false;
    await db.collection("isoRegisters").doc(ch.id).update(upd); Object.assign(ch, upd); return true;
  }
  const recent = rg => { const lim = new Date(); lim.setDate(lim.getDate() - 365); const ys = lim.toISOString().slice(0, 10); return (rg || []).filter(r => r.reg === "changes" && !r.draft && String(r.date || "") >= ys); };
  const needScan = ch => !ch.rippleDone && ch.rippleScan !== VER + "|" + sig(ch);
  /* ホームから：まだ調べていない変更があるときだけ、手順書と書類を1回読んで調べる */
  async function homeScan(db, rg){
    const todo = recent(rg).filter(needScan); if (!todo.length) return 0;
    const [m, d] = await Promise.all([db.collection("envManuals").get(), db.collection("emsDocs").get()]);
    const MAN = m.docs.map(x => ({ id: x.id, ...x.data() })), DOCS = d.docs.map(x => ({ id: x.id, ...x.data() })).filter(x => !x.abolished);
    let n = 0; for (const ch of todo){ try { if (await apply(db, ch, cand(ch, rg, MAN, DOCS))) n++; } catch(e){ console.warn("ripple", e); } }
    return n;
  }
  window.Ripple = { VER, cand, sum, apply, recent, needScan, homeScan };
})();
