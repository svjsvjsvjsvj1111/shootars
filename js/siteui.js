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
        if (SITE.user?.isAnonymous) Q.append(this.btn('Sign in with Google', async () => { try { await social.save(); await SITE.google(); } catch (e) { this.toast(e.code === 'auth/popup-closed-by-user' ? 'Sign in was closed.' : 'Google sign in is not switched on for this website.'); } }));
        Q.append(el('p', { className: 'dim', textContent: `Your player ID: ${SITE.uid || '…'}` }), this.btn('Copy player ID', async () => { try { await navigator.clipboard.writeText(SITE.uid); this.toast('Copied'); } catch { this.toast(SITE.uid); } }));
      }
    }
    S.call(this, Q, re);
  };
}
