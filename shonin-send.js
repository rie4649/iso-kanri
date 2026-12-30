/* =====================================================================
   承認リンクを送る側（版 12/31-1）。環境管理責任者が自分で決めてはいけないものを、リンクで送って承認してもらう
   ・押した瞬間にリンクをコピー（スマホは、あとで待つとコピーできないことがある）→ そのあと isoApprovals/{合言葉} を作る
   ・受け取った人は shonin.html?k=合言葉 を開いて押す。答えは、もとの記録に自動で入る
   使い方: Shonin.send(db, 合言葉またはnull, {kind, to, what, box, why, effect, refCol, refId, ...}) → 合言葉
   ===================================================================== */
window.Shonin = (function(){
  const URL0 = "https://rie4649.github.io/iso-kanri/shonin.html";
  const tk = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
  const link = k => URL0 + "?k=" + encodeURIComponent(k);
  function clip(t){
    let ok = false;
    try { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;"; document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); ok = document.execCommand("copy"); ta.remove(); } catch(e){}
    try { if (navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(t).catch(() => {}); ok = true; } } catch(e){}
    return ok;
  }
  const d0 = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  /* 前の合言葉がまだ使えるなら同じリンク。なければ新しく作る */
  async function send(db, oldKey, doc){
    const k = oldKey || tk(), L = link(k), ok = clip(L);
    if (!oldKey) await db.collection("isoApprovals").doc(k).set({ ...doc, status:"wait", sent:d0(), createdMs:Date.now() });
    return { key:k, link:L, copied:ok };
  }
  return { send, link, clip };
})();
