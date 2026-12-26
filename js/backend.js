/* Online play for your own website. Inside Claude the game gets rooms, a database and player IDs from Claude.
   Here the same three things run on your own Firebase project (Realtime Database and Authentication).
   rooms/<room>/<peer>/<key>   who is there and what they send, removed the moment they leave
   docs/<path>                 saves, public player cards and who owns the 1 of 1 codes */
(() => {
  const cfg = window.SHOOTARS_CONFIG || {};
  const site = window.SITE = { on: !!(cfg.apiKey && cfg.databaseURL), uid: '', user: null, error: '' };
  if (!site.on) return;
  const app = firebase.initializeApp(cfg), auth = firebase.auth(), db = firebase.database();
  if (cfg.emulator) db.useEmulator(...cfg.emulator);
  const peer = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const safe = s => String(s).replace(/[.#$[\]\/]/g, '_');

  /* who you are: a quiet account of its own per browser, or your Google account */
  const signedIn = new Promise((ok, no) => {
    let asked = false;
    auth.onAuthStateChanged(u => {
      if (u) { site.uid = u.uid; site.user = u; ok(u); }
      else if (!asked) { asked = true; auth.signInAnonymously().catch(e => { site.error = e.code || String(e); no(e); }); }
    });
  });
  signedIn.catch(() => {});
  site.google = async () => {
    const g = new firebase.auth.GoogleAuthProvider();
    try { await auth.currentUser.linkWithPopup(g); }
    catch (e) {
      if (e.code !== 'auth/credential-already-in-use') throw e;
      await auth.signInWithCredential(e.credential); /* known from another device: go on with that account */
    }
    location.reload();
  };

  /* ----- rooms ----- */
  const open = new Map();
  async function room(name) {
    await signedIn;
    const all = db.ref('rooms/' + safe(name)), mine = all.child(peer), last = {}, peers = new Map(), subs = new Set();
    let left = false, own = {}, timer = 0, was = new Set(), touched = new Set();
    const read = s => {
      const p = {}, v = s.val() || {};
      for (const k in v) if (k !== '_by') try { p[k] = JSON.parse(v[k]); } catch {}
      return { peer: s.key, by: v._by, kind: 'viewer', sameTab: s.key === peer, isMe: v._by === site.uid, presence: p };
    };
    const list = () => [...peers.values()];
    const tell = () => {
      timer = 0;
      const now = new Set(peers.keys()), l = list();
      const x = { peers: l, joined: l.filter(p => !was.has(p.peer)), left: [...was].filter(k => !now.has(k)).map(k => ({ peer: k })), updated: l.filter(p => was.has(p.peer) && touched.has(p.peer)) };
      was = now; touched = new Set();
      for (const f of [...subs]) try { f(x); } catch (e) { console.error(e); }
    };
    const soon = () => { if (!timer) timer = setTimeout(tell, 0); };
    const put = s => { peers.set(s.key, read(s)); touched.add(s.key); soon(); };
    const gone = s => { peers.delete(s.key); soon(); };
    all.on('child_added', put, fail); all.on('child_changed', put, fail); all.on('child_removed', gone, fail);
    const errs = new Set();
    function fail(e) { site.error = e.message; for (const f of errs) f(e); }
    /* after a break in the connection everything you were showing is put back */
    const con = db.ref('.info/connected'), back = s => {
      if (!s.val() || left) return;
      mine.onDisconnect().remove();
      const v = { _by: site.uid };
      for (const k in own) v[k] = last[k] = JSON.stringify(own[k]);
      mine.update(v).catch(fail);
    };
    con.on('value', back);
    await mine.update({ _by: site.uid });
    const r = {
      name,
      peers: list,
      onPeers(f, err) { subs.add(f); if (err) errs.add(err); setTimeout(() => { if (subs.has(f)) f({ peers: list(), joined: list(), left: [], updated: [] }); }, 0); return () => { subs.delete(f); errs.delete(err); }; },
      /* only what changed goes over the wire */
      async presence(patch) {
        if (left) return;
        const v = {};
        for (const k in patch) {
          if (patch[k] === undefined) continue;
          if (patch[k] === null) { if (k in own) { delete own[k]; delete last[k]; v[k] = null; } continue; }
          const j = JSON.stringify(patch[k]);
          own[k] = patch[k];
          if (last[k] !== j) v[k] = last[k] = j;
        }
        if (Object.keys(v).length) { v._by = site.uid; await mine.update(v); }
      },
      emit() {},
      async leave() {
        if (left) return; left = true; open.delete(name);
        all.off('child_added', put); all.off('child_changed', put); all.off('child_removed', gone); con.off('value', back);
        subs.clear(); clearTimeout(timer);
        mine.onDisconnect().cancel().catch(() => {}); await mine.remove().catch(() => {});
      }
    };
    open.set(name, r);
    return r;
  }
  let root = null;
  const rooms = async () => root = root || Object.assign(await room('lobby'), { join: n => { if (!open.has(n)) { const p = room(n).catch(e => { if (open.get(n) === p) open.delete(n); throw e; }); open.set(n, p); } return Promise.resolve(open.get(n)); } });

  /* ----- documents ----- */
  const ref = p => db.ref('docs/' + p.split('/').map(safe).join('/'));
  const snap = (id, v) => ({ id, exists: !!v && typeof v.j === 'string', data: () => JSON.parse(v.j), metadata: { fromCache: false } });
  const doc = p => {
    const id = p.split('/').pop();
    return {
      path: p,
      get: async () => snap(id, (await ref(p).once('value')).val()),
      set: d => ref(p).set({ j: JSON.stringify(d), by: site.uid, t: firebase.database.ServerValue.TIMESTAMP }),
      delete: () => ref(p).remove(),
      collection: c => col(p + '/' + c),
      onSnapshot(f, err) { const h = s => f(snap(id, s.val())); ref(p).on('value', h, err); return () => ref(p).off('value', h); }
    };
  };
  const docs = s => { const l = []; s.forEach(c => { l.push(snap(c.key, c.val())); }); return { docs: l.filter(d => d.exists), metadata: { fromCache: false } }; };
  const col = c => ({
    doc: i => doc(c + '/' + i),
    async get() {
      if (c !== 'saves') return docs(await ref(c).once('value'));
      /* the owner counts how many of each weapon exist: here every player keeps their own save */
      const l = []; (await ref('data/users').once('value')).forEach(u => { const s = snap(u.key, u.child('save').val()); if (s.exists) l.push(s); });
      return { docs: l, metadata: { fromCache: false } };
    },
    onSnapshot(f, err) { const h = s => f(docs(s)); ref(c).on('value', h, err); return () => ref(c).off('value', h); }
  });

  const user = { id: async () => { await signedIn; return site.uid; }, isOwner: async () => { await signedIn; try { site.ownerUid = (await db.ref('owner').once('value')).val() || ''; return site.owner = !!site.ownerUid && site.ownerUid === site.uid; } catch { return false; } } };
  const files = { save({ filename, data }) { const u = URL.createObjectURL(data), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); return Promise.resolve(); } };
  window.claude = {
    async use(n) {
      try {
        if (n === 'room') return await rooms();
        if (n === 'db') { await signedIn; return { doc, collection: col }; }
        if (n === 'user') { await signedIn; return user; }
        if (n === 'downloads') return files;
      } catch (e) { console.warn('Shootars online:', e.code || e.message); }
      return null;
    }
  };
})();
