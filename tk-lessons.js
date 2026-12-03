/* 版 12/3-1：トラック管理アプリの「社員研修」の中身を、ISO管理で印刷するための部品。
   トラック管理の index.html をそのまま読み、研修の場面(題・説明の文・せりふ)を作る関数だけを取り出して使う。
   → トラック管理の研修を直すと、資料セットの印刷も自動で新しくなる(書き写しは不要)。
   直しの文(セリフの直し・足した用語・処分先の直し・足したページ)は truck_parking/layout から読む(1回だけ)。
   使い方：const T = await TkLessons.load(db);  T.lessons → [{k,i,t}]  /  T.scenes("L_safety") → [{title, html, say}] */
(function(){
  const SRC = "https://rie4649.github.io/truck-kanri/index.html";
  const WANT = ["LES", "lesScenes", "SG_CH", "anPageScenes", "sgPolite"];
  // 一番上の段(行のはじめ)にある宣言を、名前ごとに切り出す
  function blocks(src){
    const out = {}, order = [];
    const parts = src.split(/<script[^>]*>/i).slice(1).map(s => s.split(/<\/script>/i)[0]);
    parts.forEach(code => {
      let name = null, buf = [];
      const end = () => { if (name && !out[name]) { out[name] = buf.join("\n"); order.push(name); } name = null; buf = []; };
      code.split("\n").forEach(ln => {
        if (/^[^\s}\])]/.test(ln)) {
          end();
          const m = ln.match(/^(?:async\s+)?(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/);
          if (m) { name = m[1]; buf = [ln]; }
        } else if (name) buf.push(ln);
      });
      end();
    });
    return { out, order };
  }
  // 宣言したときに動く式があるもの(データベースや画面をさわる)は使わない。関数・文字・表・矢印関数だけ
  const safe = code => /^(?:async\s+)?function\s/.test(code) ||
    (/^(?:const|let|var)\s+[\w$]+\s*=\s*(?:\[|\{|"|'|`|-?\d|\(?\s*[\w$,\s]*\)?\s*=>)/.test(code) && !/\bdb\.|firebase\.|document\.|\$\(/.test(code.split("\n")[0].replace(/=>.*/, "")));
  function build(src){
    const { out, order } = blocks(src), names = new Set(Object.keys(out)), take = new Set();
    const skip = new Set(["layout", "db", "esc$"]);
    const visit = n => { if (take.has(n) || skip.has(n) || !out[n] || !safe(out[n])) return; take.add(n);
      const ids = out[n].match(/[A-Za-z_$][\w$]*/g) || []; new Set(ids).forEach(id => { if (names.has(id) && id !== n) visit(id); }); };
    WANT.forEach(visit);
    const code = order.filter(n => take.has(n)).map(n => out[n]).join("\n;\n");
    // まわりの部品で足りないものは、空のものを用意しておく(使われたときだけ困る)
    const stubs = "var PH_EXTRA = (typeof PH_EXTRA !== 'undefined') ? PH_EXTRA : [];";
    // eslint-disable-next-line no-new-func
    return new Function("layout", (take.has("PH_EXTRA") ? "" : stubs) + "\n" + code + "\n;return { LES: typeof LES !== 'undefined' ? LES : [], lesScenes: typeof lesScenes !== 'undefined' ? lesScenes : null, SG_CH: typeof SG_CH !== 'undefined' ? SG_CH : {}, sgPolite: typeof sgPolite !== 'undefined' ? sgPolite : (s => s), anPageScenes: typeof anPageScenes !== 'undefined' ? anPageScenes : (() => []) };");
  }
  let cache = null;
  async function load(db){
    if (cache) return cache;
    return cache = (async () => {
      const [src, lay] = await Promise.all([
        fetch(SRC, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("トラック管理を読めませんでした(" + r.status + ")"); return r.text(); }),
        db.collection("truck_parking").doc("layout").get().then(d => d.exists ? d.data() : {}).catch(() => ({}))
      ]);
      const layout = Object.assign({ rows:{}, assign:{}, calib:{}, saved:{} }, lay);
      const T = build(src)(layout);
      if (!T.lesScenes) throw new Error("トラック管理の研修が見つかりませんでした");
      return {
        lessons: (T.LES || []).filter(l => l.k !== "tour"),
        scenes(k){
          let S = T.lesScenes(k, { man: [] }) || [];
          try { S = S.concat(T.anPageScenes(k) || [], k === "L_manual" ? (T.anPageScenes("L_dis") || []) : []); } catch (e) {}   // トラック管理で足したページも
          return S.filter(s => s && s.html).map(s => {
            const o = (layout.sgSay || {})[s.key], say = (o && String(o).trim()) ? o : (s.say || "");
            const title = (String(s.html).match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "";
            return { key: s.key, title: title.replace(/<[^>]+>/g, ""), html: String(s.html).replace(/<h2>[\s\S]*?<\/h2>/, "").replace(/ style="animation-delay:[^"]*"/g, ""), say: T.sgPolite ? T.sgPolite(say) : say };
          });
        }
      };
    })().catch(e => { cache = null; throw e; });
  }
  /* 印刷用の見た目(トラック管理の研修カードを紙向けに) */
  const CSS = `
  .tkl .sc { break-inside:avoid; border:1px solid #cbd5e1; border-radius:10px; padding:10px 14px; margin:0 0 10px; }
  .tkl .sc h4 { font-size:17px; color:#0f172a; margin:0 0 6px; }
  .tkl .say { font-size:14px; line-height:1.75; color:#334155; background:#f8fafc; border-left:4px solid #94a3b8; padding:6px 10px; margin-top:8px; }
  .tkl .sgbiz { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:6px; }
  .tkl .sgbiz div { background:#f0f9ff; border-radius:8px; padding:8px 10px; font-weight:700; font-size:14px; }
  .tkl .sgbiz div span { display:inline; margin-right:4px; } .tkl .sgbiz small { font-weight:normal; color:#475569; font-size:12px; }
  .tkl .sgflow { display:flex; flex-wrap:wrap; align-items:center; gap:6px; } .tkl .sgflow div { flex:1 1 110px; background:#f0fdf4; border-radius:8px; padding:8px; text-align:center; }
  .tkl .sgflow b, .tkl .sgflow small { display:block; } .tkl .sgflow small { font-size:12px; color:#64748b; } .tkl .sgflow i { font-style:normal; color:#16a34a; font-weight:900; }
  .tkl .sgsteps { margin:0; padding-left:1.4em; font-size:14px; line-height:1.6; }
  .tkl .sgcat { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:6px; } .tkl .sgcat div { background:#f8fafc; border-radius:8px; padding:6px 10px; }
  .tkl .sgcat b { display:block; color:#c2410c; font-size:14px; } .tkl .sgcat span { font-size:13px; }
  .tkl .sgtbl { width:100%; border-collapse:collapse; font-size:13px; } .tkl .sgtbl th, .tkl .sgtbl td { border:1px solid #e2e8f0; padding:5px 6px; text-align:left; vertical-align:top; } .tkl .sgtbl th { background:#f1f5f9; }
  .tkl .sgok { margin-top:8px; padding:6px 10px; border-radius:8px; background:#fff7ed; color:#9a3412; font-weight:700; font-size:13px; }
  .tkl .sgdis { display:flex; flex-wrap:wrap; gap:6px; } .tkl .sgdis button { border:1px solid #fecaca; background:#fff; border-radius:8px; padding:4px 8px; font-size:13px; }
  .tkl .sgdis button b, .tkl .sgdis button small { display:block; }
  .tkl .sgdisone { display:flex; gap:10px; align-items:center; margin-bottom:6px; } .tkl .sgdisone b { display:block; font-size:16px; } .tkl .sgdisone small { color:#64748b; }
  .tkl .sglimg { display:block; max-width:100%; max-height:150mm; margin:0 auto; object-fit:contain; } .tkl .sgcap { font-size:11px; color:#64748b; text-align:right; }
  .tkl.pics { display:grid; grid-template-columns:1fr 1fr; gap:10px; } .tkl.pics .sc { margin:0; } .tkl.pics .sglimg { max-height:110mm; }
  .tkl .sgh3 { font-size:14px; margin:8px 0 4px; color:#0f766e; }`;
  window.TkLessons = { load, CSS, _blocks: blocks, _build: build };
})();
