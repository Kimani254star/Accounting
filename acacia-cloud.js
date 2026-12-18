/* ===== acacia-cloud: Ledger cloud layer, on the same Sweet Flowers Supabase project as learn-to-code =====
   - Sign in / sign up with Supabase Auth (the SAME email + password as the Sweet Flowers site)
   - Each login's projects are saved in table codecanvas_data (one row per user) and load on any device
   - Same email + password on Sweet Flowers and here = same Supabase user
   Needs codecanvas_sweetflowers.sql to be run once in the Sweet Flowers Supabase project. Offline: falls back to this browser's copy. */
(function (w) {
  'use strict';
  var URL_ = 'https://dvyboakfwecqnjqjczur.supabase.co';
  var KEY_ = 'sb_publishable__bL-cHZPo4AejqQXtf0HTg_x5TjXPDe';
  var AUTH_KEY = 'ledger_sfg_auth_v1', TABLE = 'codecanvas_data', ROW = 'ledger';   /* same table as learn-to-code, but its own row (key='ledger') so the two apps never overwrite each other */
  var cfg = null, ctx = null, timer = 0;
  var rawSet = Storage.prototype.setItem;
  var low = function (v) { return String(v == null ? '' : v).trim().toLowerCase(); };
  var enc = encodeURIComponent;
  var isCloudId = function (id) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || '')); };
  function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

  /* ---- hashing (only for the offline sign-in copy kept on this device) ---- */
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function newSalt() { var a = new Uint8Array(16); crypto.getRandomValues(a); return hex(a); }
  async function hash(pass, salt) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pass))); }
  async function verify(d, pass) {
    d = d || {};
    if (d.passwordHash && d.passwordSalt) return (await hash(pass, d.passwordSalt)) === d.passwordHash;
    return typeof d.password === 'string' && d.password === pass;
  }

  /* ---- Supabase Auth (REST), session kept in this browser ---- */
  function getAuth() { try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) { return null; } }
  function setAuth(a) { try { if (a) rawSet.call(localStorage, AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY); } catch (e) {} }
  function authFrom(j) {
    var u = j.user || {}, m = u.user_metadata || {};
    return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || (Math.floor(Date.now() / 1000) + (j.expires_in || 3600)),
      user: { id: u.id, email: low(u.email), name: m.name || m.full_name || '' } };
  }
  async function authReq(path, body, token) {
    var ctl = w.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    try {
      var r = await fetch(URL_ + '/auth/v1/' + path, { method: 'POST', signal: ctl ? ctl.signal : undefined,
        headers: { apikey: KEY_, Authorization: 'Bearer ' + (token || KEY_), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
      if (t) clearTimeout(t);
      var j = null; try { j = await r.json(); } catch (e) {}
      return { ok: r.ok, status: r.status, json: j };
    } catch (e) { if (t) clearTimeout(t); throw err('offline', 'Cannot reach the cloud. Check your internet connection.'); }
  }
  var refreshing = null;
  /* returns a valid access token, refreshing it when it is about to expire; throws 'offline' or 'expired' */
  async function token() {
    var a = getAuth(); if (!a) throw err('expired', 'Please log in again.');
    if (a.expires_at - 60 > Date.now() / 1000) return a.access_token;
    if (!refreshing) refreshing = (async function () {
      var r = await authReq('token?grant_type=refresh_token', { refresh_token: a.refresh_token });
      if (!r.ok) { if (r.status >= 400 && r.status < 500) { setAuth(null); throw err('expired', 'Your session ended. Please log in again.'); } throw err('offline', 'Could not refresh the session.'); }
      var na = authFrom(r.json); setAuth(na); return na.access_token;
    })().then(function (t) { refreshing = null; return t; }, function (e) { refreshing = null; throw e; });
    return refreshing;
  }
  async function req(path, opt) {
    var tk = await token();
    var ctl = w.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    try {
      var h = { apikey: KEY_, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' };
      var o = Object.assign({ signal: ctl ? ctl.signal : undefined }, opt || {}); o.headers = Object.assign(h, (opt && opt.headers) || {});
      var r = await fetch(URL_ + '/rest/v1/' + path, o);
      if (t) clearTimeout(t);
      return r;
    } catch (e) { if (t) clearTimeout(t); throw err('offline', 'Cannot reach the cloud. Check your internet connection.'); }
  }
  function rpc() { return Promise.reject(err('rpc', 'Not available')); }
  function userRec(a, pass, salt, h) {
    return { companyId: a.user.id, company: '', name: a.user.name || a.user.email.split('@')[0], email: a.user.email, role: 'Administrator', passwordHash: h, passwordSalt: salt };
  }

  /* sign in with the Sweet Flowers email + password. Returns the user, or null when the email/password is wrong. */
  async function signIn(email, pass) {
    email = low(email);
    var r = await authReq('token?grant_type=password', { email: email, password: pass });
    if (!r.ok) {
      if (r.status === 400 || r.status === 401 || r.status === 422) {
        var m = String((r.json && (r.json.msg || r.json.error_description || r.json.message)) || '');
        if (/not confirmed/i.test(m)) throw err('blocked', 'Please confirm your email first (check your inbox), then log in.');
        return null;
      }
      throw err('offline', 'Could not sign in (' + r.status + ').');
    }
    var a = authFrom(r.json); setAuth(a);
    var salt = newSalt();
    return userRec(a, pass, salt, await hash(pass, salt));
  }

  /* create a new login in the Sweet Flowers project (same login works on both sites) */
  async function register(o) {
    var email = low(o.email);
    var r = await authReq('signup', { email: email, password: o.password, data: { name: o.name || '' } });
    if (!r.ok) {
      var m = String((r.json && (r.json.msg || r.json.error_description || r.json.message)) || '');
      if (/already|registered|exists/i.test(m)) throw err('exists', 'That email already has a login.');
      throw err('rpc', m || ('Could not create the account (' + r.status + ').'));
    }
    var j = r.json || {};
    var u = j.user || (j.id ? j : null);
    if (u && u.identities && u.identities.length === 0) throw err('exists', 'That email already has a login.');
    if (!j.access_token) throw err('confirm', 'Account created. Check your email to confirm it, then log in.');
    var a = authFrom(j); setAuth(a);
    var salt = newSalt();
    return { companyId: a.user.id, passwordHash: await hash(o.password, salt), passwordSalt: salt, blocked: null };
  }

  /* a teammate login added in Settings: created as a normal login in the same project (this device's session is not touched) */
  async function addUser(o) {
    var r = await authReq('signup', { email: low(o.email), password: o.password, data: { name: o.name || '' } });
    if (!r.ok) {
      var m = String((r.json && (r.json.msg || r.json.error_description || r.json.message)) || '');
      if (/already|registered|exists/i.test(m)) throw err('exists', m);
      throw err('rpc', m || ('HTTP ' + r.status));
    }
    var u = (r.json && (r.json.user || r.json)) || {};
    if (u.identities && u.identities.length === 0) throw err('exists', 'That email already has a login.');
    var salt = newSalt();
    return { passwordHash: await hash(o.password, salt), passwordSalt: salt };
  }
  function setRole() { return Promise.resolve(); }
  function removeUser() { return Promise.resolve(); }   /* logins cannot be deleted from the browser; the local entry is removed by the app */
  async function gate() { return null; }

  /* keep a copy of the user in this browser so the app's own session code keeps working (and offline sign-in) */
  function cacheUser(usersKey, u) {
    try {
      var list = JSON.parse(localStorage.getItem(usersKey) || '[]');
      var rec = { companyId: u.companyId, company: u.company, name: u.name, email: low(u.email), role: u.role, passwordHash: u.passwordHash, passwordSalt: u.passwordSalt };
      var i = list.findIndex(function (x) { return low(x.email) === rec.email && x.companyId === rec.companyId; });
      if (i > -1) { list[i] = Object.assign({}, list[i], rec); delete list[i].password; } else list.push(rec);
      rawSet.call(localStorage, usersKey, JSON.stringify(list));
    } catch (e) {}
  }
  function verifyLocal(u, pass) { return verify(u, pass); }
  function migrate() { return Promise.resolve(null); }

  /* ---- data sync (one JSON blob per user, table codecanvas_data) ----
     Record-level three-way merge + compare-and-swap push, so the same login open on two devices does not overwrite itself.
       base = the copy last agreed with the cloud (acx_base_*), local = this browser's copy, remote = the cloud's copy.
     - records (arrays of objects that have an id) are merged one by one; a record edited on one side and deleted on the other is kept
     - a field changed on both sides keeps this browser's value; counters (next..., ...number) keep the larger value
     - a push only succeeds if the cloud copy is still the one we merged with (updated_at must match); otherwise we merge again */
  var syncTimer = 0, syncBusy = false, pendingRender = false, hookReload = null, hookRender = null;
  function tsKey(c) { return 'acx_ts_' + cfg.app + '_' + (c || ctx.companyId); }
  function dirtyKey(c) { return 'acx_dirty_' + cfg.app + '_' + (c || ctx.companyId); }
  function baseKey(c) { return 'acx_base_' + cfg.app + '_' + (c || ctx.companyId); }

  /*MERGE-START*/
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v);
  }
  function same(a, b) { return canon(a) === canon(b); }
  function isObj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function idKeyFor(arrs) {
    var cands = ['id', '_id', 'uid'];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var ok = arrs.every(function (a) {
        var seen = {};
        return a.every(function (x) {
          if (!isObj(x) || x[c] == null || x[c] === '') return false;
          var k = String(x[c]); if (seen[k]) return false; seen[k] = 1; return true;
        });
      });
      if (ok) return c;
    }
    return null;
  }
  function mergeArr(b, l, r) {
    var k = idKeyFor([b, l, r]), out = [], seen = {};
    if (k) {
      var mb = {}, ml = {}, mr = {};
      b.forEach(function (x) { mb[x[k]] = x; }); l.forEach(function (x) { ml[x[k]] = x; }); r.forEach(function (x) { mr[x[k]] = x; });
      var take = function (id) {
        if (seen[id]) return; seen[id] = 1;
        var inB = id in mb, inL = id in ml, inR = id in mr;
        if (inL && inR) out.push(merge3(mb[id], ml[id], mr[id]));
        else if (inL) { if (!inB || !same(mb[id], ml[id])) out.push(ml[id]); }
        else if (inR) { if (!inB || !same(mb[id], mr[id])) out.push(mr[id]); }
      };
      r.forEach(function (x) { take(x[k]); }); l.forEach(function (x) { take(x[k]); });
      return out;
    }
    /* no ids: treat the array as a set of values */
    var sb = {}, sl = {}, sr = {};
    b.forEach(function (x) { sb[canon(x)] = 1; }); l.forEach(function (x) { sl[canon(x)] = 1; }); r.forEach(function (x) { sr[canon(x)] = 1; });
    var add = function (x) {
      var c = canon(x); if (seen[c]) return; seen[c] = 1;
      var inB = c in sb, inL = c in sl, inR = c in sr;
      if ((inL && inR) || (inL && !inB) || (inR && !inB)) out.push(x);
    };
    r.forEach(add); l.forEach(add);
    return out;
  }
  function merge3(b, l, r, name) {
    if (same(l, r)) return l;
    if (same(b, l)) return r;
    if (same(b, r)) return l;
    if (Array.isArray(l) && Array.isArray(r)) return mergeArr(Array.isArray(b) ? b : [], l, r);
    if (isObj(l) && isObj(r)) {
      var bb = isObj(b) ? b : {}, out = {}, keys = {};
      [l, r, bb].forEach(function (o) { Object.keys(o).forEach(function (k) { keys[k] = 1; }); });
      Object.keys(keys).forEach(function (k) {
        var inB = k in bb, inL = k in l, inR = k in r;
        if (inL && inR) out[k] = merge3(bb[k], l[k], r[k], k);
        else if (inL) { if (!inB || !same(bb[k], l[k])) out[k] = l[k]; }
        else if (inR) { if (!inB || !same(bb[k], r[k])) out[k] = r[k]; }
      });
      return out;
    }
    if (typeof l === 'number' && typeof r === 'number' && /^(next|counter|seq)|(number|counter|seq)$/i.test(name || '')) return Math.max(l, r);
    return l;
  }
  function mergeValue(baseStr, localStr, remoteStr) {
    var p = function (s) { try { return JSON.parse(s); } catch (e) { return undefined; } };
    var l = p(localStr), r = p(remoteStr);
    if (l === undefined) return remoteStr;
    if (r === undefined) return localStr;
    return JSON.stringify(merge3(baseStr == null ? undefined : p(baseStr), l, r));
  }
  /*MERGE-END*/

  var rowQ = function () { return 'user_id=eq.' + enc(ctx.companyId) + '&key=eq.' + ROW; };
  async function getRow() {
    var r = await req(TABLE + '?select=value,updated_at&' + rowQ());
    if (!r.ok) throw err('offline', 'Could not read data (' + r.status + '). Run codecanvas_sweetflowers.sql in Supabase.');
    var j = await r.json(), row = j[0] || null;
    if (row && typeof row.value !== 'string') row.value = JSON.stringify(row.value);
    return row;
  }
  /* compare-and-swap write: succeeds only if the cloud copy still has updated_at = prevTs (or does not exist yet when prevTs is empty) */
  async function casPush(v, prevTs) {
    var now = new Date().toISOString(), r, j;
    try {
      if (!prevTs) {
        r = await req(TABLE, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ user_id: ctx.companyId, key: ROW, value: v, updated_at: now }) });
        if (r.status === 409) return 'conflict';
      } else {
        r = await req(TABLE + '?' + rowQ() + '&updated_at=eq.' + enc(prevTs), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ value: v, updated_at: now }) });
      }
      if (!r.ok) return 'error';
      j = await r.json();
      if (!j[0]) return 'conflict';
      return { ts: j[0].updated_at };
    } catch (e) { return 'error'; }
  }
  function commit(v, ts) {
    rawSet.call(localStorage, tsKey(), ts || '');
    rawSet.call(localStorage, baseKey(), v);
    localStorage.removeItem(dirtyKey());
  }
  async function syncNow() {
    if (!ctx || !isCloudId(ctx.companyId) || syncBusy) return false;
    syncBusy = true;
    var changed = false;
    try {
      for (var n = 0; n < 4; n++) {
        var dk = cfg.dataKey(ctx.companyId), local = localStorage.getItem(dk), res, row = await getRow();
        var last = localStorage.getItem(tsKey()), dirty = localStorage.getItem(dirtyKey()) === '1';
        if (!row) {
          if (local == null) break;
          res = await casPush(local, null);
          if (res === 'conflict') continue;
          if (res === 'error') break;
          if (localStorage.getItem(dk) === local) commit(local, res.ts);
          break;
        }
        if (row.updated_at === last) {                       /* cloud unchanged since our last sync */
          if (!dirty || local == null) break;
          if (local === row.value) { commit(local, row.updated_at); break; }
          res = await casPush(local, row.updated_at);
          if (res === 'conflict') continue;
          if (res === 'error') break;
          if (localStorage.getItem(dk) === local) commit(local, res.ts);
          break;
        }
        if (!dirty || local == null) {                       /* cloud moved on, nothing of ours to keep: take the cloud copy */
          rawSet.call(localStorage, dk, row.value); commit(row.value, row.updated_at); changed = true; break;
        }
        var merged = mergeValue(localStorage.getItem(baseKey()), local, row.value);
        if (merged === row.value) {
          if (localStorage.getItem(dk) === local) { rawSet.call(localStorage, dk, merged); commit(merged, row.updated_at); changed = true; }
          break;
        }
        res = await casPush(merged, row.updated_at);
        if (res === 'conflict') continue;
        if (localStorage.getItem(dk) !== local) break;       /* edited while we were saving: leave it, the next sync merges it in */
        rawSet.call(localStorage, dk, merged); changed = true;
        if (res === 'error') { rawSet.call(localStorage, baseKey(), row.value); break; }
        commit(merged, res.ts);
        break;
      }
    } catch (e) {}
    syncBusy = false;
    if (changed) applyRemote();
    return changed;
  }
  function schedule() {
    if (!ctx || !isCloudId(ctx.companyId)) return;
    rawSet.call(localStorage, dirtyKey(), '1');
    clearTimeout(timer); timer = setTimeout(function () { syncNow(); }, 2500);
  }
  /* page closing: one last compare-and-swap write; it only goes through if nobody else saved since our last sync (otherwise it stays unsaved and is merged next time) */
  function flush() {
    if (!ctx || !isCloudId(ctx.companyId) || localStorage.getItem(dirtyKey()) !== '1') return;
    clearTimeout(timer);
    var a = getAuth(), v = localStorage.getItem(cfg.dataKey(ctx.companyId)), last = localStorage.getItem(tsKey());
    if (!a || v == null || !last) return;
    var dk = dirtyKey();
    try {
      fetch(URL_ + '/rest/v1/' + TABLE + '?' + rowQ() + '&updated_at=eq.' + enc(last), { method: 'PATCH', keepalive: v.length < 60000,
        headers: { apikey: KEY_, Authorization: 'Bearer ' + a.access_token, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({ value: v, updated_at: new Date().toISOString() }) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.length) localStorage.removeItem(dk); })
        .catch(function () {});
    } catch (e) {}
  }
  async function pullData() { await syncNow(); }

  /* the app registers two callbacks: reload (re-read its in-memory data from storage) and render (redraw the current screen) */
  function onRemote(reload, render) { hookReload = reload; hookRender = render; }
  function typing() {
    var a = document.activeElement;
    return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable) && a.type !== 'button' && a.type !== 'checkbox' && a.type !== 'radio';
  }
  function paint() {
    if (!pendingRender || typing()) return;
    pendingRender = false;
    try { if (hookRender) hookRender(); } catch (e) { console.error(e); }
  }
  function applyRemote() {
    try { if (hookReload) hookReload(); } catch (e) { console.error(e); }
    pendingRender = true; paint();
  }
  function startPoll() { clearInterval(syncTimer); syncTimer = setInterval(function () { if (document.hidden) return; paint(); syncNow(); }, 30000); }
  function stopPoll() { clearInterval(syncTimer); syncTimer = 0; }

  /* called when a user enters the app: returns 'ok' | 'local' | 'blocked:<message>' */
  async function start(user) {
    ctx = { companyId: user.companyId, email: low(user.email), role: user.role || '' };
    if (!isCloudId(ctx.companyId)) return 'local';
    var a = getAuth();
    if (!a || a.user.id !== ctx.companyId) { ctx = null; return 'blocked:Please log in again with your Sweet Flowers email and password.'; }
    try { await token(); }
    catch (e) { if (e.code === 'expired') { ctx = null; return 'blocked:Your session ended. Please log in again.'; } return 'local'; }   /* offline: keep working on this device */
    try { await pullData(); } catch (e) {}
    startPoll();
    return 'ok';
  }
  function stop() {
    flush(); stopPoll(); ctx = null;
    var a = getAuth(); setAuth(null);
    if (a) { try { fetch(URL_ + '/auth/v1/logout?scope=local', { method: 'POST', keepalive: true, headers: { apikey: KEY_, Authorization: 'Bearer ' + a.access_token } }).catch(function () {}); } catch (e) {} }
  }

  function init(c) {
    cfg = c;
    Storage.prototype.setItem = function (k, v) {
      rawSet.apply(this, arguments);
      try { if (this === w.localStorage && ctx && k === cfg.dataKey(ctx.companyId)) schedule(); } catch (e) {}
    };
    w.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); else syncNow(); });
  }

  w.AcaciaCloud = { onRemote: onRemote, sync: syncNow, init: init, signIn: signIn, register: register, addUser: addUser, setRole: setRole, removeUser: removeUser, cacheUser: cacheUser, verifyLocal: verifyLocal, migrate: migrate, start: start, stop: stop, flush: flush, isCloudId: isCloudId, gate: gate, URL: URL_, KEY: KEY_, rpc: rpc, req: req };
})(window);
