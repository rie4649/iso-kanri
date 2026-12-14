/* 版 12/14-1：ISO管理の読み込みを軽くする（どの画面にも同じものを入れる）
   ・台帳を「まるごと」読む（db.collection("名前").get()）ときだけ、読んだ中身をこの端末（IndexedDB）に3時間覚える
   ・ISO管理の中でその台帳に書きこむ（足す・直す・消す）と、その台帳だけ「読み直す」にする（同じ端末のどの画面でも）
   ・同じ画面の中で同じ台帳を何回読んでも、読むのは1回
   ・条件つきの読み（where など）と、見はり（onSnapshot）は、今までどおり
   ・ほかのアプリ（点検ラクラク・電話依頼など）から入った記録は、3時間以内に反映
   ・すぐに新しくしたいときは IsoCache.clear()（ホームの「最新にする」） */
(function(){
  if (!window.firebase || !firebase.firestore || window.IsoCache) return;
  const F = firebase.firestore, CR = F.CollectionReference, DR = F.DocumentReference, WB = F.WriteBatch;
  if (!CR || !CR.prototype) return;
  const TTL = 3 * 3600 * 1000, DK = "isoDirty1", MEM = {};
  const now = () => Date.now();
  const dirtyMap = () => { try { return JSON.parse(localStorage.getItem(DK) || "{}"); } catch(e){ return {}; } };
  const mark = col => { if (!col) return; try { const m = dirtyMap(); m[col] = now(); localStorage.setItem(DK, JSON.stringify(m)); } catch(e){} delete MEM[col]; };
  const colOfDoc = r => { try { return r && r.parent && r.parent.id; } catch(e){ return ""; } };
  /* 書きこみを見はる（その台帳だけ「読み直す」にする） */
  const wrap = (P, m, colOf) => { if (!P || !P[m] || P[m]._ic) return; const o = P[m]; P[m] = function(){ try { mark(colOf(this, arguments)); } catch(e){} return o.apply(this, arguments); }; P[m]._ic = 1; };
  wrap(CR.prototype, "add", r => r.id);
  ["set", "update", "delete"].forEach(m => wrap(DR && DR.prototype, m, r => colOfDoc(r)));
  ["set", "update", "delete"].forEach(m => wrap(WB && WB.prototype, m, (b, a) => colOfDoc(a[0])));
  /* 覚える置き場 */
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((ok, ng) => { try { const r = indexedDB.open("isoCache2", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error); } catch(e){ ng(e); } }));
  const iget = async k => { try { const d = await idb(); return await new Promise(ok => { const q = d.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); } catch(e){ return null; } };
  const iset = async (k, v) => { try { const d = await idb(); d.transaction("kv", "readwrite").objectStore("kv").put(v, k); } catch(e){} };
  const iclear = async () => { try { const d = await idb(); d.transaction("kv", "readwrite").objectStore("kv").clear(); } catch(e){} };
  /* 日時(Timestamp)は数字にして覚え、取り出すときに戻す。ふつうでない物が入っている台帳は覚えない */
  const BAD = {};
  const pack = v => { if (v === null || typeof v !== "object") return typeof v === "function" ? undefined : v;
    if (typeof v.toMillis === "function" && "seconds" in v) return { __ts:[v.seconds, v.nanoseconds] };
    if (Array.isArray(v)) return v.map(pack);
    const pr = Object.getPrototypeOf(v); if (pr !== Object.prototype && pr !== null){ throw BAD; }
    const o = {}; for (const k in v) o[k] = pack(v[k]); return o; };
  const unpack = v => { if (v === null || typeof v !== "object") return v; if (v.__ts) return new F.Timestamp(v.__ts[0], v.__ts[1]); if (Array.isArray(v)) return v.map(unpack); const o = {}; for (const k in v) o[k] = unpack(v[k]); return o; };
  /* 読んだ結果の形（今までの画面が使っているところだけ：docs / forEach / size / empty / id / data() / exists / ref） */
  const snapOf = (col, rows) => { const docs = rows.map(([id, d]) => ({ id, exists:true, data:() => unpack(d), get:k => unpack(d)[k], ref:col.doc(id), metadata:{ fromCache:true, hasPendingWrites:false } }));
    return { docs, size:docs.length, empty:!docs.length, forEach:f => docs.forEach(f), docChanges:() => [], metadata:{ fromCache:true, hasPendingWrites:false }, query:col }; };
  const orig = CR.prototype.get || F.Query.prototype.get;
  CR.prototype.get = function(opt){
    const col = this, name = col.id, path = col.path || name;
    if (opt || col.parent || window.ISO_CACHE_OFF) return orig.call(col, opt);   /* 下の階層の台帳・指定つきは今までどおり */
    const dt = dirtyMap()[name] || 0, m = MEM[path];
    if (m && m.ms > dt && now() - m.ms < TTL) return m.p;
    const p = (async () => {
      const c = await iget(path);
      if (c && c.ms > dt && now() - c.ms < TTL && Array.isArray(c.rows)) return snapOf(col, c.rows);
      const s = await orig.call(col), ms = now();
      try { iset(path, { ms, rows:s.docs.map(d => [d.id, pack(d.data())]) }); } catch(e){ /* 覚えられない中身はそのまま */ }
      return s;
    })();
    MEM[path] = { ms:now(), p }; p.catch(() => { delete MEM[path]; });
    return p;
  };
  window.IsoCache = { clear(){ for (const k in MEM) delete MEM[k]; try { localStorage.setItem(DK, "{}"); } catch(e){} return iclear(); }, mark };
})();
