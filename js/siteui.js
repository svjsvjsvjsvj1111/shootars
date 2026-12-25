/* What only your own website needs: an online section in the settings, and the right words about saving. */
{
  const T = vault.text;
  vault.text = function () { return !SITE.on ? 'Saved in this browser only. Copy a backup code so you can never lose it.' : social.kept ? (SITE.user && !SITE.user.isAnonymous ? 'Saved online with your Google account.' : 'Saved online for this browser. Sign in with Google to get it back on other devices.') : 'Not saved online yet.'; };
  const S = ui.settings;
  ui.settings = function (Q, re) {
    if (!M.on) {
      Q.append(el('h3', { textContent: 'Online' }));
      if (!SITE.on) Q.append(el('p', { className: 'dim', textContent: 'This website has no online settings yet, so you play against bots. The README shows how to add them in config.js.' }));
      else {
        Q.append(el('p', { className: 'dim', textContent: SITE.error ? `Online problem: ${SITE.error}` : `Connected${SITE.owner ? ' as the owner of the game' : ''}.` }));
        if (SITE.user?.isAnonymous) Q.append(this.btn('Sign in with Google', async () => { try { social.save().catch(() => {}); /* the window has to open right away, or the browser blocks it */ await SITE.google(); } catch (e) { const c = e.code || String(e); console.error(e); this.toast({ 'auth/popup-closed-by-user': 'Sign in was closed.', 'auth/cancelled-popup-request': 'Sign in was closed.', 'auth/popup-blocked': 'Your browser blocked the sign in window. Allow pop-ups for this website and try again.', 'auth/operation-not-allowed': 'Google sign in is not switched on in Firebase.', 'auth/unauthorized-domain': `Add ${location.hostname} to Authorized domains in Firebase.`, 'auth/network-request-failed': 'No connection to Google. Try again.' }[c] || `Google sign in failed: ${c}`); } }));
        Q.append(el('p', { className: 'dim', textContent: `Your player ID: ${SITE.uid || '…'}` }), this.btn('Copy player ID', async () => { try { await navigator.clipboard.writeText(SITE.uid); this.toast('Copied'); } catch { this.toast(SITE.uid); } }));
      }
    }
    S.call(this, Q, re);
  };
}
/* iPhones never let a website go full screen, but a game on the Home Screen opens without the browser bars. */
{
  const ios = /iPhone|iPod/.test(navigator.userAgent), app = navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  if (ios && !app) {
    const show = u => {
      const B = $('dlgB'), guest = !SITE.user || SITE.user.isAnonymous; u.fr = null; B.className = 'slim';
      B.replaceChildren(el('h2', { textContent: 'Play on a bigger screen' }), el('p', { textContent: '1. Tap Share in Safari.  2. Choose Add to Home Screen.  3. Open Shootars from your Home Screen.' }),
        el('p', { className: 'dim', textContent: guest ? 'Sign in with Google first (Settings, Online). The Home Screen version starts empty, and signing in there brings your progress back.' : 'Sign in with Google there too, and your progress comes with you.' }),
        el('button', { className: 'go', textContent: 'OK', on: () => { SND.ui(); $('dlg').hidden = true; } }));
      $('dlg').hidden = false;
    };
    const S = ui.settings; ui.settings = function (Q, re) { Q.append(this.btn('Play on a bigger screen', () => show(this))); S.call(this, Q, re); };
    const O = ui.open; ui.open = function () { O.call(this); if (PRO.m > 0 && !store.get('a2h', 0)) setTimeout(() => { if (this.phase === 'menu' && $('dlg').hidden) { store.set('a2h', 1); show(this); } }, 1500); };
  }
}
