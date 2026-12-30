/* 版 12/30-1：ISO管理の共通の形（年度を選ぶ・流れの図・数字の箱・一覧）で出す画面
   苦情・問い合わせ（comms）、ゾーン報告（zoneReport）、産業廃棄物の行先経路（routes）、文書の配布記録（distrib）
   plan.html の render() から PP[k](reg, list, help) で呼ぶ。plan.html の put・cardsHtml・planPaper・sFold・openEdit・ycFy を使う */
const PPS = { fy: 0, kind: "処分委託", sel: 0, edit: false, zone: {}, snap: {} };
const ppFyOf = d => { const s = String(d || ""), y = Number(s.slice(0, 4)), m = Number(s.slice(5, 7)); return y ? (m >= 8 ? y : y - 1) : 0; };
const ppIn = (d, fy) => ppFyOf(d) === fy;
function ppYear(){
  const now = ycFy(); if (!PPS.fy) PPS.fy = now;
  const ys = []; for (let y = now; y >= 2024; y--) ys.push(y);
  return '<select onchange="PPS.fy=Number(this.value);PPS.sel=0;render()" style="width:auto;max-width:100%;font:inherit;font-size:16px;font-weight:800;border:1px solid #1e3a5f;border-radius:8px;padding:6px 10px;color:#1e3a5f;background:#fff;">' +
    ys.map(y => '<option value="' + y + '"' + (y === PPS.fy ? ' selected' : '') + '>' + y + '年度（' + y + '年8月〜' + (y + 1) + '年7月）</option>').join("") + '</select>';
}
function ppChips(list, cur, fn){ return list.map(([k, n]) => '<button onclick="' + fn + '(\'' + k + '\')" style="font:inherit;font-weight:800;font-size:14px;border-radius:999px;padding:7px 14px;cursor:pointer;' + (k === cur ? 'background:#1e3a5f;color:#fff;border:1px solid #1e3a5f;' : 'background:#fff;color:#64748b;border:1px solid #cbd5e1;') + '">' + esc(k) + (n != null ? ' ' + n : '') + '</button>').join(""); }
function ppRow(inner){ return '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px;">' + inner + '</div>'; }
/* スタックの図と同じ形：左＝入るもの、まん中＝主役、右＝出るもの。線が光って流れる */
function ppFig(L, C, R){
  const W = 1140, H = 150, y = H / 2;
  const box = (x, w, h, t, u, big) => (big ? '<g filter="url(#ppg)">' : '<g>') + '<rect x="' + x + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="14" fill="#fff" stroke="' + (big ? '#2563eb' : '#cbd5e1') + '" stroke-width="' + (big ? 2 : 1.2) + '"/></g><text x="' + (x + w / 2) + '" y="' + (y - 4) + '" text-anchor="middle" font-size="' + (big ? 20 : 16) + '" font-weight="800" fill="#0f172a">' + esc(t) + '</text><text x="' + (x + w / 2) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="13" fill="#64748b">' + esc(u) + '</text>';
  const ln = (x1, x2) => '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#2563eb" stroke-width="2"/><circle r="4" fill="#2563eb"><animateMotion dur="1.6s" repeatCount="indefinite" path="M' + x1 + ',' + y + ' L' + x2 + ',' + y + '"/></circle>';
  return '<div class="card" style="padding:6px 10px;"><svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block;"><defs><filter id="ppg"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#2563eb" flood-opacity=".45"/></filter></defs>' +
    ln(260, 440) + ln(700, 880) + box(20, 240, 84, L[0], L[1]) + box(440, 260, 110, C[0], C[1], 1) + box(880, 240, 84, R[0], R[1]) + '</svg></div>';
}
function ppKp(A){ return '<div style="display:grid;grid-template-columns:repeat(' + A.length + ',1fr);gap:10px;margin-bottom:10px;">' + A.map(([t, n, c]) => '<div class="card" style="margin:0;border-left:6px solid ' + c + ';"><div style="font-size:13px;color:#64748b;">' + esc(t) + '</div><div style="font-size:28px;font-weight:800;color:' + c + ';">' + n + '<small style="font-size:14px;color:#64748b;font-weight:400;"> 件</small></div></div>').join("") + '</div>'; }
function ppSec(t, sub){ return '<div style="font-size:16px;font-weight:800;color:#1e3a5f;margin:14px 0 6px;">' + esc(t) + (sub ? '<span style="font-size:13px;color:#64748b;font-weight:400;margin-left:8px;">' + esc(sub) + '</span>' : '') + '</div>'; }
const ppLead = t => '<p class="sLead">' + esc(t) + '</p>';
const ppSmall = a => '<div class="card" style="padding:10px 16px;display:flex;gap:18px;flex-wrap:wrap;">' + a.map(([t, f]) => '<a href="javascript:void 0" onclick="' + f + '" style="color:#475569;font-size:14px;">' + esc(t) + '</a>').join("") + '</div>';
const PP = {};

/* ---------- 苦情・問い合わせ：電話依頼から苦情らしいものを拾い集めて残す ---------- */
PP.comms = (reg, list, help, put) => {
  const L = list.filter(r => !r.draft && ppIn(r.date, PPS.fy)), open = L.filter(r => r.status === "対応中").length;
  put(ppLead("苦情・問い合わせ・提案を集めて残す画面です。電話依頼から、苦情らしいものを自動で拾います。ここで書くことはありません。") + ppRow(ppYear()) +
    ppFig(["電話依頼", "苦情らしい言葉を拾う"], ["苦情・問い合わせ", "集めて残す"], ["内部監査・レビュー", "7.4 の証拠"]) +
    '<div id="phoneCand"></div>' + ppKp([["この年度の件数", L.length, "#1e3a5f"], ["対応中", open, open ? "#b45309" : "#64748b"], ["対応済み", L.length - open, "#0d9488"]]) +
    ppSec(PPS.fy + "年度に集めたもの", L.length + "件") + (L.length ? cardsHtml(reg, L) : '<div class="sNone">この年度はまだありません</div>') +
    ppSmall([["手で1件足す（電話以外で受けたとき）", "openEdit()"]]) + sFold("paper", "PDFで残す（年度ごとの一覧）", planPaper(reg, L)) + help);
  setTimeout(() => { try { phoneCand(); } catch(e){} }, 0);
};

/* ---------- ゾーン報告：クリーン度チェックの「改善点」と「全体備考」を集める ---------- */
async function ppZoneLoad(fy){
  if (PPS.zone[fy]) return;
  PPS.zone[fy] = { rows: null };
  try { const s = await db.collection("cleanlinessChecks").where("date", ">=", fy + "-08-01").where("date", "<=", (fy + 1) + "-07-31").get();
    const out = []; s.docs.forEach(d => { const c = d.data(), dt = String(c.date || "");
      (c.zones || []).forEach(z => { if (String(z.note || "").trim()) out.push({ date: dt, zone: z.name || "", text: String(z.note).trim(), tag: "改善点" }); });
      if (String(c.notes || "").trim()) out.push({ date: dt, zone: "全体", text: String(c.notes).trim(), tag: "全体備考" }); });
    PPS.zone[fy].rows = out.sort((a, b) => b.date.localeCompare(a.date));
  } catch(e){ console.error(e); PPS.zone[fy].rows = []; PPS.zone[fy].err = 1; }
  if (cur === "zoneReport") render();
}
PP.zoneReport = (reg, list, help, put) => {
  const fy = PPS.fy || ycFy(), Z = PPS.zone[fy]; if (!Z) ppZoneLoad(fy);
  const rows = Z && Z.rows, man = list.filter(r => !r.draft && ppIn(r.date, fy));
  const md = s => Number(String(s).slice(5, 7)) + "/" + Number(String(s).slice(8, 10));
  const tbl = !rows ? '<div class="sNone">クリーン度チェックを読んでいます…</div>' : rows.length ? '<div class="card">' + rows.map(r =>
    '<div style="display:grid;grid-template-columns:70px 90px 1fr;gap:10px;align-items:baseline;border-bottom:1px solid #eef2f7;padding:9px 2px;font-size:15px;"><span style="color:#64748b;">' + md(r.date) + '</span><b style="color:#1e3a5f;">' + esc(r.zone) + '</b><span>' + esc(r.text) +
    '<span style="font-size:11.5px;border:1px solid #cbd5e1;border-radius:999px;padding:1px 8px;color:#64748b;margin-left:8px;white-space:nowrap;">' + r.tag + '</span></span></div>').join("") + '</div>'
    : '<div class="sNone">この年度は、改善点・全体備考に書いたものはありません</div>';
  put(ppLead("クリーン度チェックの「改善点」と「全体備考」に書いたことを、自動で集めます。ここで書くことはありません。") + ppRow(ppYear()) +
    ppFig(["クリーン度チェック", "改善点・全体備考"], ["ゾーン報告", "自動で集める"], ["内部監査・レビュー", "8.1・10.2 の証拠"]) +
    ppSec(fy + "年度に集めたもの", rows ? rows.length + "件" : "") + tbl +
    (man.length ? ppSec("前に手で書いたもの", man.length + "件") + cardsHtml(reg, man) : '') +
    ppSmall([["クリーン度チェックを開く", "location.href='index.html#sec=clean'"]]) + sFold("paper", "PDFで残す（年度ごとの一覧）", planPaper(reg, man)) + help);
};

/* ---------- 産業廃棄物の行先経路：① 品目 → ② 運ぶ → ③ 中間処理 → ④ 処分 ---------- */
const ppKinds = [["処分委託", "処分委託"], ["売却", "売却"], ["一般廃棄物", "一般廃棄物"]];
function ppKind(k){ PPS.kind = k; PPS.sel = 0; render(); }
function ppSel(i){ PPS.sel = i; render(); }
async function ppSnapLoad(fy){
  if (PPS.snap[fy] !== undefined) return; PPS.snap[fy] = null;
  try { const d = await db.collection("isoSettings").doc("routes_" + fy).get(); PPS.snap[fy] = d.exists ? JSON.parse(d.data().rows || "[]") : []; } catch(e){ PPS.snap[fy] = []; }
  if (cur === "routes") render();
}
/* 今の年度の行先を、年度の控えとして残す（中身が変わったときだけ書く）。前の控えとちがえば、変更管理記録（6.3）にも自動で残す */
let ppSnapBusy = false;
async function ppSnapSave(fy, rows){
  const pick = r => ({ item: r.item || "", carrier: r.carrier || "", mid: r.mid || "", final: r.final || "", kind: r.kind || "", note: r.note || "" });
  const v = JSON.stringify(rows.map(pick).sort((x, y) => (x.item + x.mid + x.final).localeCompare(y.item + y.mid + y.final)));
  try { if (localStorage.getItem("routesSnap_" + fy) === v) return; } catch(e){}
  if (ppSnapBusy) return; ppSnapBusy = true;
  try {
    const ref = db.collection("isoSettings").doc("routes_" + fy), d = await ref.get();
    if (d.exists && d.data().rows !== v){
      const key = r => r.item + "｜" + r.mid + "｜" + r.final, old = JSON.parse(d.data().rows || "[]"), now = JSON.parse(v);
      const ok = new Set(old.map(key)), nk = new Set(now.map(key));
      const add = now.filter(r => !ok.has(key(r))).map(r => r.item + "（" + [r.mid, r.final].filter(Boolean).join("→") + "）"), del = old.filter(r => !nk.has(key(r))).map(r => r.item + "（" + [r.mid, r.final].filter(Boolean).join("→") + "）");
      if (add.length || del.length) await addChange("【産業廃棄物の行先経路】" + (add.length ? "新しい行先：" + add.join("、") + "。" : "") + (del.length ? "なくなった行先：" + del.join("、") + "。" : ""),
        "委託先・処分先の変更。委託契約書・マニフェストの行先を合わせる", "EMS-B-06 産業廃棄物行先経路（行先経路の画面から自動）");
    }
    if (!d.exists || d.data().rows !== v) await ref.set({ rows: v, at: today() });
    try { localStorage.setItem("routesSnap_" + fy, v); } catch(e){}
  } catch(e){ console.warn("行先の控え", e); }
  ppSnapBusy = false;
}
function ppRouteSvg(items, sel){
  const clean = v => { const s = String(v || "").trim(); return s === "-" || s === "－" ? "" : s; };
  items = items.map(r => ({ ...r, mid: clean(r.mid), final: clean(r.final) }));
  const fl = r => (!r.final || r.final === r.mid || r.final === "売却") ? [] : r.final.split("・").map(x => x.trim()).filter(Boolean);
  const order = []; items.forEach(r => { const k = r.mid || "→" + r.final; if (!order.includes(k)) order.push(k); });
  items = items.map((r, i) => ({ ...r, _i: i })).sort((a, b) => order.indexOf(a.mid || "→" + a.final) - order.indexOf(b.mid || "→" + b.final));
  const mids = [...new Set(items.filter(r => r.mid).map(r => r.mid))], finals = [...new Set(items.flatMap(fl))];
  const S = items.find(r => r._i === sel) || items[0];
  const rowh = 32, W = 1140, n = items.length, Hc = n * rowh + 70, X0 = 10, XC = 330, XM = 560, XF = 880, wI = 250, wM = 250, wF = 250;
  const yI = i => 60 + i * rowh, spread = (m, i) => 60 + (i + .5) * ((n * rowh - 10) / Math.max(1, m)) - rowh / 2;
  const yM = m => spread(mids.length, mids.indexOf(m)), yF = f => spread(finals.length, finals.indexOf(f)), my = 60 + n * rowh / 2 - 16;
  const G1 = "#2563eb", G2 = "#0d9488", G3 = "#4f46e5";
  let s = '<svg viewBox="0 0 ' + W + ' ' + Hc + '" style="width:100%;display:block;"><defs><linearGradient id="ppl" x1="0" x2="1"><stop offset="0" stop-color="' + G1 + '"/><stop offset="1" stop-color="' + G2 + '"/></linearGradient><filter id="ppw"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="' + G1 + '" flood-opacity=".6"/></filter></defs>';
  const P = (d, on) => '<path d="' + d + '" fill="none" stroke="' + (on ? 'url(#ppl)' : '#e9edf3') + '" stroke-width="' + (on ? 3.2 : 1) + '"' + (on ? ' filter="url(#ppw)"' : '') + '/>';
  [false, true].forEach(on => items.forEach((r, i) => { if ((r === S) !== on) return; const a = yI(i) + 14, c0 = my + 14;
    s += P("M" + (X0 + wI) + "," + a + " C" + (XC - 50) + "," + a + " " + (XC - 50) + "," + c0 + " " + XC + "," + c0, on);
    if (r.mid){ const b = yM(r.mid) + 14; s += P("M" + (XC + 150) + "," + c0 + " C" + (XM - 70) + "," + c0 + " " + (XM - 70) + "," + b + " " + XM + "," + b, on);
      fl(r).forEach(f => { const c = yF(f) + 14; s += P("M" + (XM + wM) + "," + b + " C" + (XF - 50) + "," + b + " " + (XF - 50) + "," + c + " " + XF + "," + c, on); }); }
    else fl(r).forEach(f => { const c = yF(f) + 14; s += P("M" + (XC + 150) + "," + c0 + " C" + (XF - 200) + "," + c0 + " " + (XF - 200) + "," + c + " " + XF + "," + c, on); }); }));
  items.forEach((r, i) => { const on = r === S, y = yI(i);
    s += '<g style="cursor:pointer;" onclick="ppSel(' + r._i + ')"><rect x="' + X0 + '" y="' + y + '" width="' + wI + '" height="28" rx="14" fill="' + (on ? '#eff6ff' : '#fff') + '" stroke="' + (on ? G1 : '#e2e8f0') + '" stroke-width="' + (on ? 2 : 1) + '"/><text x="' + (X0 + 12) + '" y="' + (y + 19) + '" font-size="14" font-weight="' + (on ? 800 : 500) + '" fill="#0f172a">' + esc(r.item) + '</text></g>'; });
  s += '<g filter="url(#ppw)"><rect x="' + XC + '" y="' + (my - 50) + '" width="150" height="128" rx="18" fill="#fff" stroke="' + G1 + '" stroke-width="2.5"/></g><text x="' + (XC + 75) + '" y="' + (my + 6) + '" text-anchor="middle" font-size="21" font-weight="800">関根商店</text><text x="' + (XC + 75) + '" y="' + (my + 30) + '" text-anchor="middle" font-size="13" fill="#64748b">集める・運ぶ</text>';
  mids.forEach(m => { const y = yM(m), on = S && m === S.mid, end = items.filter(r => r.mid === m).every(r => !fl(r).length);
    s += '<rect x="' + XM + '" y="' + y + '" width="' + wM + '" height="28" rx="9" fill="' + (on ? '#ccfbf1' : '#f0fdfa') + '" stroke="' + (on ? G2 : '#99f6e4') + '" stroke-width="' + (on ? 2 : 1) + '"/><text x="' + (XM + 10) + '" y="' + (y + 19) + '" font-size="13.5" font-weight="' + (on ? 800 : 600) + '" fill="#0f172a">' + esc(m) + '</text>' + (end ? '<text x="' + (XM + wM - 8) + '" y="' + (y + 19) + '" text-anchor="end" font-size="11.5" fill="' + G2 + '" font-weight="700">ここで終わり</text>' : ''); });
  finals.forEach(f => { const y = yF(f), on = S && fl(S).includes(f);
    s += '<rect x="' + XF + '" y="' + y + '" width="' + wF + '" height="28" rx="9" fill="' + (on ? '#e0e7ff' : '#eef2ff') + '" stroke="' + (on ? G3 : '#c7d2fe') + '" stroke-width="' + (on ? 2 : 1) + '"/><text x="' + (XF + 10) + '" y="' + (y + 19) + '" font-size="13" font-weight="' + (on ? 800 : 600) + '" fill="#0f172a">' + esc(f.length > 19 ? f.slice(0, 19) + "…" : f) + '</text>'; });
  [[X0, wI, "① 品目", "#64748b"], [XC, 150, "② 運ぶ", G1], [XM, wM, "③ 中間処理", G2], [XF, wF, "④ 処分", G3]].forEach(([x, w, t, c]) => { s += '<rect x="' + (x + w / 2 - 60) + '" y="10" width="120" height="28" rx="14" fill="' + c + '"/><text x="' + (x + w / 2) + '" y="30" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">' + t + '</text>'; });
  const say = !S ? "" : S.item + "　関根商店が運ぶ" + (S.mid ? " → " + S.mid + " で中間処理" : "") + (fl(S).length ? " → " + fl(S).join("・") + " で処分" : S.final === "売却" ? " → 売却" : S.mid ? "（ここで処分まで）" : "");
  return '<div style="background:#1e3a5f;color:#fff;border-radius:14px;padding:12px 18px;font-size:17px;font-weight:800;margin-bottom:10px;">' + esc(say) + '</div><div class="card" style="padding:8px 10px;">' + s + '</svg></div>';
}
PP.routes = (reg, list, help, put) => {
  const now = ycFy(), fy = PPS.fy || now, live = list.filter(r => !r.draft);
  if (fy === now && live.length) ppSnapSave(fy, live);
  let src = live, note = "";
  if (fy !== now){ if (PPS.snap[fy] === undefined) ppSnapLoad(fy); const sn = PPS.snap[fy];
    if (sn && sn.length) src = sn; else note = sn === null ? "読んでいます…" : "この年度の控えはありません。今の行先を出しています（控えは、今年度から自動で残ります）"; }
  const cnt = k => src.filter(r => (r.kind || "処分委託") === k).length, items = src.filter(r => (r.kind || "処分委託") === PPS.kind);
  put(ppLead("品目を押すと、処分までの線が光ります。同じ中間処理先の品目は近くにならべてあります。") +
    ppRow(ppYear() + ppChips(ppKinds.map(([k]) => [k, cnt(k)]), PPS.kind, "ppKind") + '<span style="flex:1"></span><button class="btn sm" onclick="PPS.edit=!PPS.edit;render()">' + (PPS.edit ? '図にもどる' : '行先を直す') + '</button>') +
    (note ? '<p class="sTip">' + esc(note) + '</p>' : '') +
    (PPS.edit ? '<div class="sBtns"><button class="btn pri" onclick="openEdit()">＋ 行先を足す</button></div>' + cardsHtml(reg, sorted(reg).filter(r => !r.draft)) + '<p class="sTip">直したら、変更管理記録にも自動で残ります。</p>'
      : items.length ? ppRouteSvg(items, PPS.sel) : '<div class="sNone">この種類の行先はありません</div>') +
    sFold("paper", "PDFで残す（年度ごとの一覧）", planPaper(reg, list)) + help);
};

/* ---------- 文書の配布記録：版を上げると自動で残る。紙で貼ったものだけ1回押す ---------- */
PP.distrib = (reg, list, help, put) => {
  const fy = PPS.fy || ycFy(), L = list.filter(r => !r.draft && ppIn(r.date, fy)).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const auto = L.filter(r => r.auto).length, md = s => Number(String(s).slice(5, 7)) + "/" + Number(String(s).slice(8, 10));
  const rows = L.length ? '<div class="card">' + L.map(r => { const ab = /廃止/.test((r.old || "") + (r.method || "") + (r.note || ""));
    return '<div style="display:grid;grid-template-columns:60px 1fr 90px 300px 60px;gap:10px;align-items:center;border-bottom:1px solid #eef2f7;padding:9px 2px;font-size:14.5px;"><span style="color:#64748b;">' + md(r.date) + '</span><b>' + esc((r.code || "") + " " + (r.name || "")) + '</b>' +
      '<span style="font-size:13px;font-weight:800;color:' + (ab ? '#b45309' : '#0d9488') + ';">' + (ab ? '廃止' : '版を上げた') + '</span><span style="color:#334155;">' + esc([r.method, r.to].filter(Boolean).join("・") || "") + '</span>' +
      '<span style="font-size:12px;color:#64748b;border:1px solid #cbd5e1;border-radius:999px;padding:2px 8px;text-align:center;">' + (r.auto ? '自動' : '手で') + '</span></div>'; }).join("") + '</div>' : '<div class="sNone">この年度はまだありません。書類の新しい版のPDFをアプリに入れると、ここに自動で残ります</div>';
  /* 環境方針は紙で掲示している。新しい版が自動で入ったのに、そのあとの「掲示」がまだなら知らせる */
  const pol = list.filter(r => !r.draft && /A-02|環境方針/.test((r.code || "") + (r.name || ""))).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const needPost = pol[0] && pol[0].auto && !pol.some(r => r.method === "掲示" && String(r.date || "") >= String(pol[0].date || ""));
  const mit = needPost ? '<div class="card" style="border-left:5px solid #1e3a5f;"><div style="font-size:12.5px;letter-spacing:.15em;color:#1e3a5f;font-weight:800;">スタックの見立て</div><div style="font-size:15px;margin-top:4px;"><b>環境方針</b>は紙で掲示しています。新しい版に貼りかえたら、1回押してください。<button class="btn pri sm" style="margin-left:8px;" onclick="ppPosted(\'' + pol[0].id + '\')">貼りかえた</button></div></div>' : '';
  put(ppLead("手順書や書類の版を上げると、ここに自動で残ります。書くのは、紙で配ったとき・貼ったときだけです。") + ppRow(ppYear()) +
    ppFig(["文書の新しい版", "手順書・書類を直す"], ["配布記録", "自動で残る"], ["審査・7.5.3", "古い版を使わない証拠"]) +
    ppKp([["この年度の配布", L.length, "#1e3a5f"], ["自動で残った", auto, "#0d9488"], ["手で書いた", L.length - auto, "#64748b"]]) + mit +
    ppSec(fy + "年度の配布", L.length + "件") + rows + ppSmall([["紙で配ったときだけ、ここから書く", "openEdit()"]]) + sFold("paper", "PDFで残す（年度ごとの一覧）", planPaper(reg, L)) + help);
};
async function ppPosted(id){
  const s = rows.find(r => r.id === id); if (!s) return;
  const by = (localStorage.getItem("isoRecBy") || "").trim() || (prompt("記録した人の名前を入れてください") || "").trim(); if (!by) return; try { localStorage.setItem("isoRecBy", by); } catch(e){}
  try { await db.collection(ISO_REG_COL).add({ reg: "distrib", draft: false, date: today(), code: s.code || "", name: s.name || "環境方針", to: "事務所の掲示板・休憩所", method: "掲示", old: "回収・廃棄した", by, recBy: by, recDate: today(), createdMs: Date.now() }); toast("貼りかえた記録を残しました"); }
  catch(e){ toast("記録できませんでした: " + e.message); }
}
