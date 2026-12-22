/* 点検のおしらせメモ　夜の係　版 12/22-1
   ・「車両点検の記録」のスプレッドシートに、このファイルを1つ足すだけ（今あるファイルは直さない）
   ・毎晩4時ごろ、「記録_年-月」のタブから、人ごとの点検を1つにまとめて、点検ラクラクのデータベース（tenkenMemo）に書く
     - 直近42日の、1日ごとの「済／記録なし／確認待ち」と車
     - 10月からの記録で「いちばん続いた日数」（乗る予定の日に、とぎれず点検した日数）
   ・ISO管理の「点検のおしらせメモ」は、これを1回読むだけ

   さいしょにすること（1回だけ）
   上の関数のところで「おしらせメモの準備」を選んで「実行」を押す（毎晩4時の係ができて、1回目を書く） */

function おしらせメモの準備() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "おしらせメモのまとめ") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("おしらせメモのまとめ").timeBased().atHour(4).everyDays(1).inTimezone(CFG.TZ).create();
  var n = おしらせメモのまとめ();
  SpreadsheetApp.getActive().toast("おしらせメモのまとめを書きました（" + n + "人）。これからは毎晩4時に自動で動きます");
}

function おしらせメモのまとめ() {
  var ss = SpreadsheetApp.getActive(), J = TK.J, day = {}, names = {};
  /* 1 「記録_年-月」のタブを全部読む（日付・車・予定の人・判定） */
  ss.getSheets().forEach(function (sh) {
    if (!/^記録_\d{4}-\d{2}$/.test(sh.getName()) || sh.getLastRow() < 2) return;
    sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues().forEach(function (r) {
      var ds = r[0] instanceof Date ? fmt_(r[0], "yyyy-MM-dd") : String(r[0]).replace(/^'/, ""), car = String(r[1] || ""), j = String(r[8] || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(ds)) return;
      var goers = String(r[6] || "").split("・").map(function (x) { return TK.norm(x); }).filter(Boolean);
      goers.forEach(function (g) {
        names[g] = 1;
        day[g] = day[g] || {}; var d = day[g][ds] = day[g][ds] || { cars: [], wait: false, fail: false };
        if (j === J.FAIL) d.fail = true;
        else if (j === J.WAIT) d.wait = true;
        else if (j === J.OK || j === J.NONE) d.cars.push([car, j === J.OK ? 1 : 0]);
      });
    });
  });
  /* 2 人ごとに：1日の判定と、いちばん続いた日数 */
  var today = fmt_(new Date(), "yyyy-MM-dd"), from = fmt_(new Date(Date.now() - 41 * 86400000), "yyyy-MM-dd"), out = {}, first = "", last = "";
  Object.keys(names).forEach(function (g) {
    var ds = Object.keys(day[g]).sort(), run = 0, best = 0, list = [];
    ds.forEach(function (k) {
      var d = day[g][k], st;
      if (d.fail) st = "f";
      else if (d.cars.length) st = d.cars.every(function (c) { return c[1]; }) ? "o" : "x";
      else if (d.wait) st = "w";
      else return;
      if (st === "o") { run++; if (run > best) best = run; } else if (st === "x") run = 0;   // 確認待ち・集計できない日は、とぎれにしない
      if (!first || k < first) first = k; if (k > last) last = k;
      if (k >= from && k < today) list.push([k, st, d.cars.map(function (c) { return c[0] + ":" + c[1]; }).join(",")]);
    });
    out[safe_(g)] = { n: g, best: best, d: list };
  });
  var body = { at: fmt_(new Date(), "yyyy/MM/dd HH:mm"), first: first, last: last, people: out };
  var res = UrlFetchApp.fetch(CFG.TENKEN.db + "/tenkenMemo.json?auth=" + token_("tenken", CFG.TENKEN.apiKey), { method: "put", contentType: "application/json", payload: JSON.stringify(body), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("おしらせメモのまとめを書けません（" + res.getResponseCode() + "）");
  return Object.keys(out).length;
}
