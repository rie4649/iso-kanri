/* =====================================================================
   備品管理の決まり(版 12/15-4：名簿の順 byRoster を足した)：ISO管理の bihin.html・ホーム・点検ラクラクで同じ計算をする
   ・ヘルメットの交換の目安：日本ヘルメット工業会の目安（ABS・PCなどの樹脂は使い始めから3年、FRPは5年）。法律の決まりではない
   ・色：緑＝まだ先、黄＝半年以内、赤＝交換の時期
   ・台帳は sekine-store の isoBihin/all の1件(people の配列)
   ===================================================================== */
(function(){
  var MATS = ["ABS", "PC", "PE", "FRP", "その他"];
  var years = function(m){ return m === "FRP" ? 5 : 3; };
  var mo = function(s){ var m = String(s || "").match(/^(\d{4})\/(\d{1,2})/); return m ? (+m[1]) * 12 + (+m[2]) : 0; };
  var now = function(){ var d = new Date(); return d.getFullYear() * 12 + d.getMonth() + 1; };
  var lim = function(p){ var s = mo(p.hStart); return s ? s + years(p.hMat) * 12 : 0; };
  var ym = function(n){ return Math.floor((n - 1) / 12) + "/" + String((n - 1) % 12 + 1).padStart(2, "0"); };
  function rest(p){
    var L = lim(p); if (!L) return ["n", "使い始めを入れる"];
    var r = L - now(); if (r <= 0) return ["r", "交換の時期"];
    var y = Math.floor(r / 12), m = r % 12;
    return [r <= 6 ? "y" : "g", "あと" + (y ? y + "年" : "") + (m ? m + "か月" : "")];
  }
  window.BihinRule = {
    MATS: MATS,
    WHY_H: ["期限が来た", "割れた・ひび", "落とした・強くぶつけた", "なくした", "その他"],
    WHY_D: ["爪がへった・曲がった", "ばねがゆるい", "こわれた", "なくした", "その他"],
    rest: rest,
    limitYM: function(p){ var L = lim(p); return L ? ym(L) : ""; },
    left: function(p){ var L = lim(p); return L ? L - now() : 999; },
    byRoster: function(a){ return (a || []).slice().sort(function(x, y){ return (x.ord || 999) - (y.ord || 999) || String(x.name).localeCompare(String(y.name), "ja"); }); },
    sorted: function(a){ return (a || []).slice().sort(function(x, y){ return (lim(x) || 1e9) - (lim(y) || 1e9) || String(x.name).localeCompare(String(y.name), "ja"); }); }
  };
})();
