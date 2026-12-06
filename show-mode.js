/* =====================================================================
   版 12/6-1：見せるモード(全ページ共通)
   監査・説明のときに、会社のタブレット1台でISO管理を見せるためのモード。
   ・ONの間は、編集・削除・追加・保存などの「書き換えにつながるボタン」を隠す(見た目だけ。OFFで元どおり)
   ・入力画面(モーダル)の中の入力欄とチェックボックスは押せなくする(中身は見られる。閉じる・キャンセルは押せる)
   ・文字を1割大きくする。版の表示・アプリを追加・❓説明 などの社内向けの表示を隠す
   ・ON/OFFは localStorage(isoShowMode)に覚えるので、ほかのページへ移っても続く
   ・Firestore は読まない・書かない。各ページの処理(関数)は変えない
   使い方：ISO管理のトップの「👀 見せるモード」ボタン、ほかのページは右上の「👀 見せるモード中 ✕」で切りかえ
   ===================================================================== */
(function(){
  var KEY = "isoShowMode", VER = "版 12/6-1";
  var on = false; try { on = localStorage.getItem(KEY) === "1"; } catch(e){}
  var html = document.documentElement;
  var isIndex = /\/(index\.html)?$/.test(location.pathname) || /\/iso-kanri\/?$/.test(location.pathname);
  var noZoom = /\/(show|slideshow)\.html$/.test(location.pathname);   // 見せる用の画面は、もともと大きいので拡大しない

  /* ---- 見た目(CSS) ---- */
  var css =
    /* 書き換えにつながるボタン(クラスで決まっているもの ＋ 文字で見つけたもの sm-hide) */
    "html.show-mode .sm-hide, html.show-mode .btn-edit, html.show-mode .btn-delete, html.show-mode .btn-delete-inline, html.show-mode .btn-save," +
    "html.show-mode .add-master-form, html.show-mode .purpose-edit-btn, html.show-mode .btn.del, html.show-mode .btn.ed, html.show-mode .btn.fix," +
    "html.show-mode input[type=file]," +
    /* 社内向けの小さい表示 */
    "html.show-mode .appVer, html.show-mode #appVer, html.show-mode #installBtn, html.show-mode .install-btn, html.show-mode #helpTgl" +
    "{display:none !important;}" +
    /* 入力画面の中の入力欄・チェックは押せなくする(見るだけ) */
    "html.show-mode .sm-lock{pointer-events:none !important;}" +
    "html.show-mode input.sm-lock, html.show-mode textarea.sm-lock, html.show-mode select.sm-lock{background-color:#f8fafc !important;}" +
    (noZoom ? "" : "html.show-mode body{zoom:1.1;}") +
    /* ほかのページの右上の帯 */
    "#smBadge{position:fixed;top:8px;right:8px;z-index:9500;display:none;align-items:center;gap:6px;background:#7c3aed;color:#fff;border-radius:999px;padding:6px 8px 6px 12px;font-size:13px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,.25);font-family:inherit;}" +
    "#smBadge button{border:none;background:rgba(255,255,255,.25);color:#fff;border-radius:999px;width:26px;height:26px;font-size:14px;font-weight:900;cursor:pointer;line-height:1;}" +
    "html.show-mode #smBadge{display:flex;}" +
    /* トップのボタン */
    ".sm-toggle{border:1.5px solid rgba(255,255,255,.7);background:transparent;color:#fff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;}" +
    "html.show-mode .sm-toggle{background:#7c3aed;border-color:#7c3aed;}" +
    "@media print{#smBadge{display:none !important;}}";
  var st = document.createElement("style"); st.id = "showModeCss"; st.textContent = css;
  (document.head || html).appendChild(st);

  /* ---- 書き換えにつながるボタンを、文字で見つける ---- */
  // 隠す：削除・編集・保存・追加・登録 など。　残す：閉じる・キャンセル・やめる(押しても書き換わらない)
  var HIDE = /削除|消す|修正|編集|保存|追加|足す|✏|🗑|💾|📥|📤|登録|記録する|として記録|に記録|を記録|記録に入れる|書き換|書き込|入れ直す|新しい版|廃止|取り消|確定|実施済み|外す|変更|変える|直す|片づけ|取り込|取込|アップ|添付|下書き|まとめて付ける|全員\s*参加|全員\s*確|全部チェック|使用を再開|使っていない|使っている|苦情ではない|戻す|もどす|クリア|そろえる|選び直す|どこに使う|残す|設定|新しく入った人|新しいセット|担当を入れる|貼る|写真を入れ|入れる$|承認|確認した|確認する|^＋|^\+|^➕|^良$|^否$/;
  var HIDE_HEAD = /^(📥|📤|✏|🗑|💾|＋|➕|削除|編集|保存する|追加)/;   // 長い文字のボタンは、はじめの言葉だけで決める
  var KEEP = /閉じる|キャンセル|やめる|開く|見る|印刷|保存した|^✕$|^×$|見せるモード/;   // 見るだけ・印刷だけのボタンは残す
  var BTN_SEL = "button, input[type=button], input[type=submit], input[type=reset], a[onclick], [role=button], label.btn";
  var MODAL_SEL = ".modal, .modal-overlay, .modalBg, [class*='modal'], dialog, form, .add-master-form";
  var SEARCHY = /検索|🔍|しぼ|絞|search|find|filter|探/i;
  function textOf(el){ return String(el.textContent || el.value || el.getAttribute("aria-label") || el.title || "").replace(/\s+/g, " ").trim(); }
  function scan(root){
    var list = (root && root.querySelectorAll) ? root.querySelectorAll(BTN_SEL) : [];
    for (var i = 0; i < list.length; i++){
      var el = list[i]; if (el.closest && el.closest("#smBadge")) continue;
      if (el.classList.contains("sm-toggle")) continue;
      var t = textOf(el); if (el.getAttribute("data-sm-t") === t) continue;
      el.setAttribute("data-sm-t", t);
      var isTab = !!(el.closest && el.closest(".tabs, #tabs, [role=tablist], nav, .hm-tabs, #fdTabs, .tab-bar"));   // 切りかえのタブ(「変更管理記録」など)は見るための入口
      var hide = !!t && !KEEP.test(t) && ((!isTab && t.length <= 24 && HIDE.test(t)) || HIDE_HEAD.test(t) || /承認/.test(t));
      el.classList.toggle("sm-hide", hide);
    }
    var ins = (root && root.querySelectorAll) ? root.querySelectorAll("input, select, textarea, [contenteditable=''], [contenteditable=true]") : [];
    for (var j = 0; j < ins.length; j++){
      var f = ins[j], type = String(f.type || "").toLowerCase();
      if (f.classList.contains("sm-lock") || f.getAttribute("data-sm-l")) continue;
      if (/^(button|submit|reset|hidden|file)$/.test(type)) continue;
      var hint = (f.placeholder || "") + " " + (f.id || "") + " " + (f.className || "") + " " + (f.name || "") + " " + (f.getAttribute("aria-label") || "");
      var lock = false;
      if (type === "checkbox" || type === "radio") lock = true;                         // チェックはその場で保存されることが多い
      else if (f.isContentEditable || f.getAttribute("contenteditable") != null) lock = true;
      else if (f.closest && f.closest(MODAL_SEL) && !SEARCHY.test(hint) && type !== "search") lock = true;   // 入力画面の中だけ
      if (lock) f.classList.add("sm-lock");
      f.setAttribute("data-sm-l", "1");
    }
  }
  var timer = null;
  function later(){ if (timer) return; timer = setTimeout(function(){ timer = null; scan(document.body); }, 120); }

  /* ---- ON/OFF ---- */
  function apply(){
    html.classList.toggle("show-mode", on);
    if (document.body) document.body.classList.toggle("show-mode", on);
    var b = document.querySelectorAll(".sm-toggle");
    for (var i = 0; i < b.length; i++) b[i].textContent = on ? "👀 見せるモード中(押すと戻る)" : "👀 見せるモード";
  }
  function set(v){ on = !!v; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch(e){} apply(); if (on) scan(document.body); }
  function toggle(){ set(!on); }
  window.ISOShowMode = { set: set, toggle: toggle, isOn: function(){ return on; }, scan: function(){ scan(document.body); }, ver: VER };
  html.classList.toggle("show-mode", on);
  window.addEventListener("storage", function(e){ if (e.key === KEY){ on = e.newValue === "1"; apply(); } });   // ほかのタブで切りかえたとき

  function init(){
    if (!isIndex && !document.getElementById("smBadge")){
      var d = document.createElement("div"); d.id = "smBadge"; d.title = "見せるモード(" + VER + ")";
      d.innerHTML = '<span>👀 見せるモード中</span><button type="button" aria-label="見せるモードをやめる" title="見せるモードをやめる">✕</button>';
      d.querySelector("button").onclick = function(){ set(false); };
      document.body.appendChild(d);
    }
    apply(); scan(document.body);
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch(e){}
  }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();
