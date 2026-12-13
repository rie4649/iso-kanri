/* =====================================================================
   版 12/6-4：見せるモード(全ページ共通) ＋ 連動(ほかの端末に同じページを出す)。トラック管理(会社案内・社員研修)でも使う
   監査・説明のときに、会社のタブレット1台でISO管理を見せるためのモード。
   ・ONの間は、編集・削除・追加・保存などの「書き換えにつながるボタン」を隠す(見た目だけ。OFFで元どおり)
   ・入力画面(モーダル)の中の入力欄とチェックボックスは押せなくする(中身は見られる。閉じる・キャンセルは押せる)
   ・文字を1割大きくする。版の表示・アプリを追加・❓説明 などの社内向けの表示を隠す
   ・ON/OFFは localStorage(isoShowMode)に覚えるので、ほかのページへ移っても続く
   ・Firestore は読まない・書かない。各ページの処理(関数)は変えない
   使い方：版 12/7-5 からボタンはなし。連動で「見る側」にした端末だけが見せるモードになる(見せる側はいつもの画面のまま)
   版 12/6-2 連動：「📡 連動」で、この端末を「見せる側」か「見る側」にする。
     見せる側が開いたページ(と、上下の位置)を isoSettings/showLive に書き、見る側はそれを見張って同じページを開く。
     書くのはページを移ったとき・スクロールしたとき(1秒に1回まで)だけ。見る側の読み取りは、変わったときに1回ずつ。
     役は localStorage の isoShowRole("send"/"follow")に覚える
   版 12/6-4：川村さんの画面1つで始める・やめる。見る側の端末は、はじめに1回だけ live.html を開いておけば、
     あとは「待っています」の画面で待って、川村さんが始めると自動でついていく(やめると、また待つ画面に戻る)
   ===================================================================== */
(function(){
  /* 版 12/13-5：ほかの画面の中に開かれたとき(環境への取り組みの「会社案内」の中のトラック管理など)は、連動を何もしない。
     見る側の端末で、中の画面が「待っています」の画面に飛んでしまうのと、見せる側で、中の画面の場所を見る側へ送ってしまうのを防ぐ */
  try { if (window.self !== window.top) return; } catch(e){ return; }
  var KEY = "isoShowMode", VER = "版 12/13-6";
  // 版 12/7-5：見せるモードのボタンはなくした。見せるモード(ボタンを隠す)になるのは、連動の「見る側」の端末だけ
  var RKEY = "isoShowRole", role = ""; try { role = localStorage.getItem(RKEY) || ""; } catch(e){}
  var on = role === "follow"; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch(e){}
  var html = document.documentElement;
  var isIndex = /\/iso-kanri\/(index\.html)?$/.test(location.pathname);   // ISO管理のトップだけ(トラック管理のトップは、ほかのページと同じ扱い)
  var isIso = /\/iso-kanri\//.test(location.pathname);
  var noZoom = !isIso || /\/(show|slideshow)\.html$/.test(location.pathname);   // ISO管理の外(トラック管理)は拡大しない   // 見せる用の画面は、もともと大きいので拡大しない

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
    "html.show-mode #smBadge, html.sm-send #smBadge{display:flex;}" +
    "html.sm-send #smBadge{background:#0891b2;}" +
    /* トップのボタン */
    ".sm-toggle{border:1.5px solid rgba(255,255,255,.7);background:transparent;color:#fff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;}" +
    "html.show-mode .sm-toggle{background:#7c3aed;border-color:#7c3aed;}" +
    ".sm-live{border:1.5px solid rgba(255,255,255,.7);background:transparent;color:#fff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;margin-right:8px;}" +
    ".sm-live.on{background:#0891b2;border-color:#0891b2;}" +
    "#smLivePanel{position:fixed;z-index:9600;top:60px;right:10px;width:300px;max-width:calc(100vw - 20px);background:#fff;color:#1f2937;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.3);padding:14px;font-size:14px;line-height:1.6;}" +
    "#smLivePanel b{display:block;font-size:16px;color:#1e3a5f;margin-bottom:4px;}" +
    "#smLivePanel button{display:block;width:100%;text-align:left;border:1.5px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:10px 12px;margin-top:8px;font-size:15px;font-weight:700;cursor:pointer;color:#1e3a5f;}" +
    "#smLivePanel button small{display:block;font-weight:normal;font-size:12px;color:#64748b;}" +
    "#smLivePanel button.cur{border-color:#0891b2;background:#ecfeff;}" +
    "#smBadge .lv{background:rgba(255,255,255,.25);width:auto;padding:0 8px;font-size:12px;}" +
    "@media print{#smBadge, #smLivePanel{display:none !important;}}";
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
      if (el.classList.contains("sm-toggle") || el.classList.contains("sm-live")) continue;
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
    html.classList.toggle("sm-send", role === "send");
    if (document.body) document.body.classList.toggle("show-mode", on);
    var b = document.querySelectorAll(".sm-toggle");
    for (var i = 0; i < b.length; i++) b[i].textContent = on ? "👀 見せるモード中(押すと戻る)" : "👀 見せるモード";
    var lb = document.querySelectorAll(".sm-live");
    for (var k = 0; k < lb.length; k++){ lb[k].textContent = role === "send" ? "📡 連動中：見せる側" : role === "follow" ? "📺 連動中：見る側" : "📡 連動"; lb[k].classList.toggle("on", !!role); }
    var bt = document.querySelector("#smBadge span");
    if (bt) bt.textContent = role === "send" ? "📡 見せる側（連動中）" : role === "follow" ? "📺 見る側（連動中）" : "👀 見せるモード中";
  }
  function set(v){ on = !!v; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch(e){} if (!on && role) setRole(""); apply(); if (on) scan(document.body); }
  function toggle(){ set(!on); }
  /* ===================== 連動(ほかの端末に同じページを出す) ===================== */
  var CFG = { apiKey: "AIzaSyD99Mx0MnGpLSQjV7830bS7-gdCBSM9DGY", authDomain: "sekine-store.firebaseapp.com", projectId: "sekine-store", storageBucket: "sekine-store.firebasestorage.app", messagingSenderId: "781856496751", appId: "1:781856496751:web:e2e1e5de4cd803415a819a" };
  var lastStKey = "", firstSnap = true;
  var liveRef = null, liveUnsub = null, lastLoc = "", lastSent = "", lastSy = -1, syTimer = null, pollT = null, myId = "";
  try { myId = sessionStorage.getItem("smLiveId") || ""; if (!myId){ myId = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("smLiveId", myId); } } catch(e){ myId = Math.random().toString(36).slice(2, 10); }
  function loadJs(src){ return new Promise(function(ok, ng){ var x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = ng; document.head.appendChild(x); }); }
  function getRef(){
    // 版 12/7-3：連動には名前つきの別アプリ「smLive」を使う。ページ自身の Firebase([DEFAULT])にはさわらない
    // (前は [DEFAULT] を先に作ってしまい、あとでページが initializeApp するとエラーになって、トラック管理が止まっていた)
    if (liveRef) return Promise.resolve(liveRef);
    var load = (window.firebase && firebase.firestore) ? Promise.resolve() :
      loadJs("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js")
        .then(function(){ return loadJs("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"); })
        .then(function(){ return loadJs("https://rie4649.github.io/sekine-store/sekine-auth.js?v=1").catch(function(){}); });
    return load.then(function(){
      var app; try { app = firebase.app("smLive"); } catch(e){ app = firebase.initializeApp(CFG, "smLive"); }
      liveRef = app.firestore().collection("isoSettings").doc("showLive");
      return liveRef;
    });
  }
  // ページの場所は「/iso-kanri/plan.html#legal」のように、アプリの名前から書く(トラック管理にも移れるように)
  function pathNow(){ var p = location.pathname; return /\/$/.test(p) ? p + "index.html" : p; }
  function here(){ return pathNow() + location.search + location.hash; }
  function absUrl(u){ return /^\//.test(u) ? u : "/iso-kanri/" + u; }   // 版 12/6-2 で書いた古い形(plan.html#…)も読めるように
  function sy(){ var h = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); return Math.round(Math.min(1, Math.max(0, window.scrollY / h)) * 100) / 100; }
  function send(url){
    if (role !== "send") return;
    if (url) lastSent = url;
    var y = sy();
    var o = { url: lastSent || here(), sy: y, at: Date.now(), by: myId, live: true }; if (url) o.st = null;   // ページが変わったら、ページの中の状態(会社案内の場面など)は消す
    getRef().then(function(r){ return r.set(o, { merge: true }); }).catch(function(e){ console.warn("連動の書き込みエラー", e && e.message); });
    lastSy = y;
  }
  // ページの中の状態を送る(トラック管理の会社案内の「何章の何場面」など)。見る側は window.smApplyState(st) で同じにする
  function sendState(st){
    if (role !== "send") return;
    getRef().then(function(r){ return r.set({ url: lastSent || here(), st: st == null ? null : st, at: Date.now(), by: myId }, { merge: true }); }).catch(function(e){ console.warn("連動の書き込みエラー", e && e.message); });
  }
  function startSend(){
    lastLoc = here(); lastSent = (isIndex && !location.hash) ? (window._smSec ? "/iso-kanri/index.html#sec=" + window._smSec : "/iso-kanri/index.html") : lastLoc;
    send(lastSent);
    clearInterval(pollT);
    pollT = setInterval(function(){ var h = here(); if (h !== lastLoc){ lastLoc = h; send(h); } }, 700);   // タブの切りかえ(アドレスの#)も追いかける
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!startSend._vis){ startSend._vis = true;
      // 別のタブ(ISO管理 → 会社案内)から戻ってきたとき、見る側もこのページに戻す
      document.addEventListener("visibilitychange", function(){ if (role === "send" && document.visibilityState === "visible"){ lastLoc = here(); send((isIndex && !location.hash) ? (window._smSec ? "/iso-kanri/index.html#sec=" + window._smSec : "/iso-kanri/index.html") : lastLoc); } }); }
  }
  function onScroll(){ if (role !== "send" || syTimer) return; syTimer = setTimeout(function(){ syTimer = null; var y = sy(); if (Math.abs(y - lastSy) >= 0.02) send(); }, 1000); }
  function applyHere(url){
    // 見る側：同じページの中の切りかえは、そのページの関数で。ちがうページは開き直す
    url = absUrl(url);
    var file = url.split(/[?#]/)[0], hash = (url.split("#")[1] || ""), cur = pathNow();
    if (file === cur){
      if (isIndex && typeof window.openSection === "function"){ var m = hash.match(/^sec=(.+)$/); window.openSection(m ? decodeURIComponent(m[1]) : "home"); return true; }
      if (url === here()) return true;
      if (hash && typeof window.goKey === "function"){ window.goKey(hash); return true; }
      if (hash && typeof window.setTab === "function"){ window.setTab(hash); return true; }
    }
    try { sessionStorage.setItem("smApplied", url); } catch(e){}
    location.href = url; return false;
  }
  function startFollow(){
    getRef().then(function(r){
      if (liveUnsub) liveUnsub();
      liveUnsub = r.onSnapshot(function(snap){
        // 版 12/6-7：端末に残っている古いデータ(キャッシュ)は使わない。前のページに戻る→新しいページへ…と、読み込み直しをくり返していた
        if (snap.metadata && snap.metadata.fromCache) return;
        var d = snap.data() || {}; if (role !== "follow") return;
        var lastAt = 0; try { lastAt = Number(sessionStorage.getItem("smAt") || 0); } catch(e){}
        if (d.at && d.at < lastAt) return;   // 前に使ったのより古い知らせは使わない
        try { if (d.at) sessionStorage.setItem("smAt", String(d.at)); } catch(e){}
        var waiting = /\/iso-kanri\/live\.html$/.test(pathNow());
        if (d.live === false || !d.url || (d.at && Date.now() - d.at > 3 * 3600000)){   // 見せる側がやめた・3時間より前 → 待つ画面へ
          if (!waiting){ try { sessionStorage.removeItem("smApplied"); localStorage.setItem("smFrom", location.href); } catch(e){} location.href = "/iso-kanri/live.html"; }   // 版 12/13-6：「見る側」をやめたら、元の画面へ戻れるように覚える
          return;
        }
        var applied = ""; try { applied = sessionStorage.getItem("smApplied") || ""; } catch(e){}
        var go = function(){ if (typeof d.sy === "number"){ var h = Math.max(0, document.documentElement.scrollHeight - window.innerHeight); window.scrollTo({ top: Math.round(h * d.sy), behavior: "smooth" }); } };
        var stGo = function(wait){   // ページの中の状態(会社案内の場面など)
          var k = JSON.stringify(d.st == null ? null : d.st); if (k === lastStKey) return; lastStKey = k;
          setTimeout(function(){ if (typeof window.smApplyState === "function"){ try { window.smApplyState(d.st == null ? null : d.st); } catch(e){ console.warn(e); } } }, wait);
        };
        if (d.url !== applied){
          try { sessionStorage.setItem("smApplied", d.url); } catch(e){}
          if (!applyHere(d.url)) return;
          setTimeout(go, 900); stGo(300);
        } else { go(); stGo(firstSnap ? 1500 : 0); }
        firstSnap = false;
      }, function(e){ console.warn("連動の読み込みエラー", e && e.message); });
    }).catch(function(e){ console.warn("連動できません", e && e.message); });
  }
  function stopLive(){ clearInterval(pollT); pollT = null; window.removeEventListener("scroll", onScroll); if (liveUnsub){ try { liveUnsub(); } catch(e){} liveUnsub = null; } }
  function setRole(r){
    if (role === "send" && r !== "send") getRef().then(function(ref){ return ref.set({ live: false, st: null, at: Date.now() }, { merge: true }); }).catch(function(){});   // 見る側を「待っています」に戻す
    role = r || ""; try { localStorage.setItem(RKEY, role); sessionStorage.removeItem("smApplied"); } catch(e){}
    stopLive();
    on = role === "follow"; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch(e){} if (on) scan(document.body);
    if (role === "send") startSend(); else if (role === "follow") startFollow();
    apply();
  }
  function livePanel(){
    var p = document.getElementById("smLivePanel"); if (p){ p.remove(); return; }
    p = document.createElement("div"); p.id = "smLivePanel";
    p.innerHTML = '<b>📡 ほかの端末に出す</b>この端末で開いたページが、見る側の端末にも自動で出ます。' +
      (role === "send" ? '<button type="button" data-r="">⏹ 連動をやめる<small>見る側は「待っています」の画面に戻ります</small></button>'
                       : '<button type="button" data-r="send" class="cur">▶ この端末から見せる（連動を始める）<small>見せるモードにもなります</small></button>') +
      (role === "follow" ? '<button type="button" data-r="">この端末の「見る側」をやめる</button>'
                         : '<button type="button" data-r="wait">📺 この端末を「見る側」にする<small>見る側の端末（テレビ・パソコンなど）で、はじめに1回だけ押します。待つ画面になり、次からはその画面を開いておくだけです</small></button>') +
      '<button type="button" data-r="x">閉じる</button>';
    p.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; var r = b.getAttribute("data-r"); p.remove();
      if (r === "wait"){ location.href = "/iso-kanri/live.html"; return; }
      if (r !== "x") setRole(r); });
    document.body.appendChild(p);
  }
  function hookIndex(){
    // ISO管理のトップは、画面(セクション)を切りかえてもアドレスが変わらないので、openSection に「見せる側なら知らせる」を足す
    if (typeof window.openSection !== "function" || window.openSection._sm) return;
    var o = window.openSection;
    window.openSection = function(sec){ var r = o.apply(this, arguments); window._smSec = sec === "home" ? "" : sec; if (role === "send"){ setTimeout(function(){ send(sec && sec !== "home" ? "/iso-kanri/index.html#sec=" + encodeURIComponent(sec) : "/iso-kanri/index.html"); }, 50); } return r; };
    window.openSection._sm = true;
  }

  window.ISOShowMode = { set: set, toggle: toggle, isOn: function(){ return on; }, scan: function(){ scan(document.body); }, ver: VER, live: livePanel, role: function(){ return role; }, setRole: setRole, sendState: sendState };
  html.classList.toggle("show-mode", on);
  window.addEventListener("storage", function(e){ if (e.key === RKEY){ role = e.newValue || ""; on = role === "follow"; apply(); } });   // ほかのタブで切りかえたとき

  function init(){
    if (!isIndex && !document.getElementById("smBadge")){
      var d = document.createElement("div"); d.id = "smBadge"; d.title = "見せるモード(" + VER + ")";
      d.innerHTML = '<span>👀 見せるモード中</span><button type="button" class="lv" title="ほかの端末と連動">📡</button><button type="button" class="x" aria-label="見せるモードをやめる" title="見せるモードをやめる">✕</button>';
      d.querySelector(".lv").onclick = livePanel;
      d.querySelector(".x").onclick = function(){ set(false); };
      document.body.appendChild(d);
    }
    if (isIndex) hookIndex();
    apply(); scan(document.body);
    if (role === "send") startSend(); else if (role === "follow") startFollow();
    try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch(e){}
  }
  // 版 12/7-3：ページの読み込みが終わってから始める(ページの Firebase の準備やボタンの関数ができてから)
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
