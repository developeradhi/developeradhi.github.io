/**
 * Zero-Latency Maintenance Overlay Engine
 * Author: Adarsh B A (https://adhi.is-a.dev)
 */
(function() {
  const SUPABASE_URL = 'https://mznzvxwzugimqzhhdnae.supabase.co/rest/v1/site_settings?select=is_maintenance_mode';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16bnp2eHd6dWdpbXF6aGhkbmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5ODkzNjksImV4cCI6MjEwMTU2NTM2OX0.AL0sY92IZeP_vSyqYRoKoKkE3oMPvNYukNU3uNbJhWs';

  // Inject Styles
  const style = document.createElement('style');
  style.id = 'nexus-maintenance-styles';
  style.textContent = `
    #nexus-maintenance-overlay {
      position: fixed; inset: 0; z-index: 9999999;
      display: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: #09090b; color: #f4f4f5;
      overflow-y: auto; overflow-x: hidden;
      min-height: 100vh; flex-direction: column; justify-content: space-between;
    }
    #nexus-maintenance-overlay.active {
      display: flex !important; pointer-events: all !important;
    }

    .m-header {
      padding: clamp(16px, 3vw, 24px) clamp(20px, 5vw, 40px);
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(9, 9, 11, 0.8);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .m-brand {
      font-weight: 700; font-size: 1rem; letter-spacing: -0.01em; color: #fff;
    }
    .m-status {
      display: flex; align-items: center; gap: 7px;
      font-size: 0.78rem; font-weight: 500; color: #a1a1aa;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 5px 12px; border-radius: 9999px;
    }
    .m-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #f59e0b;
      box-shadow: 0 0 6px rgba(245, 158, 11, 0.6);
    }

    .m-main {
      flex: 1; display: flex; align-items: center; justify-content: center;
      padding: clamp(32px, 6vw, 64px) clamp(20px, 4vw, 32px);
    }
    .m-card {
      background: rgba(18, 18, 22, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: clamp(28px, 6vw, 48px);
      max-width: 560px; width: 100%;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .m-badge {
      display: inline-block; font-size: 0.72rem; font-weight: 600;
      color: #f59e0b; background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.2);
      padding: 4px 10px; border-radius: 6px;
      text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px;
    }
    .m-card h1 {
      font-size: clamp(1.6rem, 4vw, 2.2rem); font-weight: 800;
      letter-spacing: -0.03em; line-height: 1.2; margin: 0 0 14px 0;
      color: #fff;
    }
    .m-card p {
      font-size: 0.98rem; line-height: 1.7; color: #a1a1aa;
      margin: 0 0 28px 0;
    }

    .m-profile {
      display: flex; align-items: center; gap: 14px;
      padding-top: 20px; border-top: 1px solid rgba(255, 255, 255, 0.08);
      margin-bottom: 24px;
    }
    .m-avatar {
      width: 44px; height: 44px; border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.15); object-fit: cover;
    }
    .m-name {
      font-size: 0.95rem; font-weight: 600; color: #fff;
    }
    .m-title {
      font-size: 0.8rem; color: #71717a;
    }

    .m-actions {
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
    }
    .m-btn-primary {
      display: inline-flex; align-items: center; justify-content: center;
      background: #fff; color: #000; font-weight: 600; font-size: 0.88rem;
      padding: 10px 20px; border-radius: 10px; text-decoration: none;
      transition: background 0.15s, transform 0.15s;
    }
    .m-btn-primary:hover {
      background: #e4e4e7; transform: translateY(-1px);
    }
    .m-btn-secondary {
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(255, 255, 255, 0.06); color: #e4e4e7; font-weight: 500; font-size: 0.88rem;
      padding: 10px 18px; border-radius: 10px; text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: background 0.15s, border-color 0.15s;
    }
    .m-btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.2);
    }

    .m-footer {
      padding: 20px clamp(20px, 5vw, 40px);
      display: flex; align-items: center; justify-content: space-between;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 0.82rem; color: #71717a; flex-wrap: wrap; gap: 12px;
    }
    .m-footer a {
      color: #a1a1aa; text-decoration: none; transition: color 0.15s;
    }
    .m-footer a:hover {
      color: #fff;
    }
    .m-links {
      display: flex; align-items: center; gap: 18px;
    }

    @media (max-width: 640px) {
      .m-actions { flex-direction: column; width: 100%; }
      .m-actions a { width: 100%; text-align: center; }
      .m-footer { flex-direction: column; align-items: center; text-align: center; }
    }
  `;
  document.head.appendChild(style);

  const NOTICE_URL = 'https://mznzvxwzugimqzhhdnae.supabase.co/rest/v1/blog_comments?select=content&post_slug=eq.__nexus_maintenance_notice__&order=created_at.desc&limit=1';
  const DEFAULT_NOTICE = "Making a few performance updates and publishing new projects. Everything will be back online shortly. If you need to reach me urgently, feel free to send an email.";

  function createOverlay() {
    let overlay = document.getElementById('nexus-maintenance-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'nexus-maintenance-overlay';
      overlay.innerHTML = `
        <header class="m-header">
          <div class="m-brand">adhi.is-a.dev</div>
          <div class="m-status">
            <span class="m-dot"></span>
            <span>Maintenance in progress</span>
          </div>
        </header>

        <main class="m-main">
          <div class="m-card">
            <span class="m-badge">Under Maintenance</span>
            <h1>I'm currently updating the site.</h1>
            <p id="nexus-maintenance-notice"></p>

            <div class="m-profile">
              <img class="m-avatar" src="https://avatars.githubusercontent.com/u/154442004?v=4" alt="Adarsh B A" width="44" height="44" loading="lazy" decoding="async" />
              <div>
                <div class="m-name">Adarsh B A</div>
                <div class="m-title">Full-Stack Engineer</div>
              </div>
            </div>

            <div class="m-actions">
              <a href="mailto:contact@adhi.is-a.dev" class="m-btn-primary">
                Contact Me
              </a>
              <a href="/status" class="m-btn-secondary">
                System Status
              </a>
            </div>
          </div>
        </main>

        <footer class="m-footer">
          <div>&copy; ${new Date().getFullYear()} Adarsh B A</div>
          <div class="m-links">
            <a href="https://github.com/developeradhi" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://linkedin.com/in/developeradhi" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="/status">Status Page</a>
          </div>
        </footer>
      `;
      document.body.appendChild(overlay);
    }
    return overlay;
  }

  function checkMaintenance() {
    fetch(SUPABASE_URL, {
      headers: { 'apikey': SUPABASE_KEY }
    }).then(r => r.json()).then(data => {
      const isM = (data && data[0]) ? Boolean(data[0].is_maintenance_mode) : false;
      const overlay = document.getElementById('nexus-maintenance-overlay') || (isM ? createOverlay() : null);

      if (isM) {
        if (overlay) {
          overlay.classList.add('active');
          const noticeEl = document.getElementById('nexus-maintenance-notice');
          if (noticeEl) {
            if (!noticeEl.textContent) noticeEl.textContent = DEFAULT_NOTICE;
            fetch(NOTICE_URL, {
              headers: { 'apikey': SUPABASE_KEY },
              cache: 'no-store'
            })
              .then(r => r.ok ? r.json() : null)
              .then(rows => {
                const msg = (rows && rows[0] && typeof rows[0].content === 'string') ? rows[0].content.trim() : '';
                noticeEl.textContent = msg || DEFAULT_NOTICE;
              })
              .catch(() => {});
          }
        }
      } else {
        const flicker = document.getElementById('maintenance-anti-flicker');
        if (flicker) flicker.remove();
        if (overlay) overlay.classList.remove('active');
      }
    }).catch(() => {
      // Graceful fallback: do not lock users out if DB query fails
      const flicker = document.getElementById('maintenance-anti-flicker');
      if (flicker) flicker.remove();
    });
  }

  // Run on initial script execution and poll
  checkMaintenance();
  setInterval(checkMaintenance, 5000);
})();
