<?php
// Separate from GA4. Only published articles, homepage and blog index.
add_action('wp_footer', function () {
    if (is_user_logged_in() || is_preview() || is_search() || is_404() ||
        !(is_front_page() || is_home() || (is_singular('post') &&
          get_post_status() === 'publish' && !post_password_required()))) {
        return;
    }
    ?>
    <script>
    (() => {
      if (location.origin !== 'https://montessorimexico.org' || window.__ammacUmami) return;
      window.__ammacUmami = true;
      const key = 'ammac-umami-v1';
      const note = ' La analítica opcional incluye Google Analytics y Umami (visitas sin cookies de Umami).';
      let sent = false;
      const fresh = key + '-pending';

      function inform() {
        for (const selector of ['.cky-notice-des', '.cky-preference-body-wrapper']) {
          const box = document.querySelector(selector);
          if (!box || box.querySelector('.ammac-info')) continue;
          const info = document.createElement('p');
          info.className = 'ammac-info';
          info.textContent = note;
          box.prepend(info);
        }
      }

      function check() {
        inform();
        try {
          const elapsed = Date.now() - Number(sessionStorage.getItem(fresh));
          if (elapsed >= 0 && elapsed < 2500) return;
          sessionStorage.removeItem(fresh);
          if (window.__ammacAnalyticsConsent !== true) {
            if (window.__ammacAnalyticsConsent === false) localStorage.removeItem(key);
            return;
          }
          if (elapsed >= 2500 && elapsed < 15000) localStorage.setItem(key, 'yes');
          if (sent || localStorage.getItem(key) !== 'yes' ||
              navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
          const url = location.pathname;
          const canonical = document.querySelector('link[rel=canonical]');
          if (!canonical || canonical.href !== location.origin + url ||
              !/^\/(?:[a-z0-9-]+\/)?$/.test(url)) return;
          sent = true;
          fetch('https://metricas.montessorimexico.org/api/send', {
            method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
            redirect: 'error', cache: 'no-store',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({type:'event',payload:{
              website:'63996ee4-537f-401c-854c-f7f4e554c359',
              hostname:'montessorimexico.org', url
            }})
          }).catch(() => {});
        } catch (_) { /* No persistent permission: no measurement. */ }
      }


      document.addEventListener('click', e => {
        if (!e.isTrusted || !(e.target instanceof Element)) return;
        const button = e.target.closest('.cky-btn-accept,.cky-btn-reject,.cky-btn-preferences');
        if (!button) return;
        try {
          localStorage.removeItem(key);
          sessionStorage.removeItem(fresh);
          const section = button.closest('.cky-notice,.cky-preference-center');
          if (button.matches('.cky-btn-accept') && section?.querySelector('.ammac-info')?.getClientRects().length) {
            sessionStorage.setItem(fresh, String(Date.now()));
          }
        } catch (_) { return; }
      }, true);
      check();
      setInterval(check, 2000);
    })();
    </script>
    <?php
});
