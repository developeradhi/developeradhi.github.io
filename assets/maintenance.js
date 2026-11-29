/**
 * Zero-Latency Cyber-Obsidian Maintenance Engine
 * Author: Adarsh B A (https://adhi.is-a.dev)
 */
(function() {
  const SUPABASE_URL = 'https://mznzvxwzugimqzhhdnae.supabase.co/rest/v1/site_settings?select=is_maintenance_mode';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16bnp2eHd6dWdpbXF6aGhkbmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5ODkzNjksImV4cCI6MjEwMTU2NTM2OX0.AL0sY92IZeP_vSyqYRoKoKkE3oMPvNYukNU3uNbJhWs';

  // Inject Styles
  const style = document.createElement('style');
  style.id = 'nexus-maintenance-styles';
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=Fira+Code:wght@400;500;600&display=swap');

    #nexus-maintenance-overlay {
      position: fixed; inset: 0; z-index: 9999999;
      display: none; font-family: 'Plus Jakarta Sans', sans-serif;
      background: #070709; color: #f1f5f9;
      overflow-y: auto; overflow-x: hidden;
      min-height: 100vh; flex-direction: column; justify-content: space-between;
    }
    #nexus-maintenance-overlay.active {
      display: flex !important; pointer-events: all !important;
    }

    .m-glow {
      position: fixed; inset: 0; pointer-events: none; z-index: 0;
      background:
        radial-gradient(circle at 15% 20%, rgba(99, 102, 241, 0.12) 0%, transparent 45%),
        radial-gradient(circle at 85% 80%, rgba(6, 182, 212, 0.09) 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.04) 0%, transparent 60%);
    }
    .m-grid {
      position: fixed; inset: 0; pointer-events: none; z-index: 1;
      background-image: 
        linear-gradient(to right, rgba(255, 255, 255, 0.02) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.02) 1px, transparent 1px);
      background-size: 40px 40px;
      mask-image: radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 80%);
      -webkit-mask-image: radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0) 80%);
    }

    .m-header {
      position: relative; z-index: 10;
      padding: clamp(16px, 3vw, 24px) clamp(20px, 5vw, 48px);
      display: flex; align-items: center; justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      background: rgba(7, 7, 9, 0.6);
    }
    .m-brand {
      display: flex; align-items: center; gap: 10px;
      font-weight: 800; font-size: clamp(1rem, 2vw, 1.15rem);
      letter-spacing: -0.02em; color: #fff;
    }
    .m-brand-tag {
      font-family: 'Fira Code', monospace; font-size: 0.75rem; font-weight: 500;
      color: #06b6d4; background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.2);
      padding: 3px 8px; border-radius: 6px;
    }
    .m-capsule {
      display: flex; align-items: center; gap: 8px;
      background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.25);
      padding: 6px 14px; border-radius: 100px;
      font-family: 'Fira Code', monospace; font-size: clamp(0.72rem, 1.5vw, 0.8rem);
      font-weight: 600; color: #fde68a;
    }
    .m-pulse {
      width: 8px; height: 8px; border-radius: 50%; background: #f59e0b;
      box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7);
      animation: mRipple 1.8s infinite;
    }
    @keyframes mRipple {
      0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7); }
      70% { box-shadow: 0 0 0 10px rgba(245, 158, 11, 0); }
      100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
    }

    .m-main {
      position: relative; z-index: 10; flex: 1;
      display: flex; align-items: center; justify-content: center;
      padding: clamp(24px, 5vw, 48px) clamp(16px, 4vw, 32px);
    }
    .m-panel {
      background: rgba(14, 18, 27, 0.75);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 28px; padding: clamp(24px, 5vw, 48px);
      max-width: 860px; width: 100%;
      box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(28px) saturate(180%);
      -webkit-backdrop-filter: blur(28px) saturate(180%);
      position: relative; overflow: hidden;
    }
    .m-panel::before {
      content: ''; position: absolute; top: 0; left: 10%; right: 10%; height: 1px;
      background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.6), rgba(6, 182, 212, 0.6), transparent);
    }
    .m-pill {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(99, 102, 241, 0.12); border: 1px solid rgba(99, 102, 241, 0.25);
      color: #c7d2fe; font-size: 0.78rem; font-weight: 700;
      letter-spacing: 0.05em; text-transform: uppercase;
      padding: 6px 14px; border-radius: 100px; margin-bottom: 20px;
    }
    .m-panel h1 {
      font-size: clamp(2rem, 5.5vw, 3.4rem); font-weight: 900;
      letter-spacing: -0.04em; line-height: 1.1; margin-bottom: 16px;
      background: linear-gradient(135deg, #ffffff 40%, #c7d2fe 80%, #a5b4fc 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .m-lead {
      color: #94a3b8; font-size: clamp(0.95rem, 2vw, 1.1rem);
      line-height: 1.7; max-width: 680px; margin-bottom: 32px;
    }

    .m-tel-grid {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px;
    }
    .m-tel-card {
      background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 16px; padding: 16px; transition: all 0.2s ease;
    }
    .m-tel-card:hover {
      background: rgba(255, 255, 255, 0.04); border-color: rgba(99, 102, 241, 0.25); transform: translateY(-2px);
    }
    .m-tel-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;
    }
    .m-tel-title {
      font-family: 'Fira Code', monospace; font-size: 0.72rem; font-weight: 600;
      color: #94a3b8; text-transform: uppercase; letter-spacing: 0.04em;
    }
    .m-dot { width: 7px; height: 7px; border-radius: 50%; }
    .m-dot-green { background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.5); }
    .m-dot-cyan { background: #06b6d4; box-shadow: 0 0 8px rgba(6, 182, 212, 0.5); }
    .m-dot-amber { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.5); }
    .m-tel-val { font-size: 0.92rem; font-weight: 700; color: #fff; margin-bottom: 4px; }
    .m-tel-desc { font-size: 0.78rem; color: #64748b; }

    .m-waveform {
      margin-bottom: 32px; padding: 12px 18px; background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 14px;
      display: flex; align-items: center; gap: 16px;
    }
    .m-wave-txt { font-family: 'Fira Code', monospace; font-size: 0.72rem; color: #64748b; white-space: nowrap; }
    .m-wave-svg {
      flex: 1; height: 24px; stroke: #06b6d4; stroke-width: 1.8; fill: none;
      filter: drop-shadow(0 0 4px rgba(6, 182, 212, 0.5));
    }

    .m-profile-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 20px; padding-top: 24px; border-top: 1px solid rgba(255, 255, 255, 0.06); flex-wrap: wrap;
    }
    .m-meta { display: flex; align-items: center; gap: 14px; }
    .m-avatar-wrap { position: relative; }
    .m-avatar {
      width: 48px; height: 48px; border-radius: 50%; object-fit: cover;
      border: 2px solid rgba(99, 102, 241, 0.4); background: #1e1e2d;
    }
    .m-online {
      position: absolute; bottom: 2px; right: 2px; width: 11px; height: 11px;
      background: #10b981; border: 2px solid #070709; border-radius: 50%;
    }
    .m-name { font-size: 0.98rem; font-weight: 700; color: #fff; }
    .m-role { font-size: 0.8rem; color: #94a3b8; }

    .m-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .m-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      font-size: 0.88rem; font-weight: 600; padding: 11px 20px; border-radius: 12px;
      text-decoration: none; transition: all 0.2s ease; min-height: 44px;
    }
    .m-btn-primary {
      background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%); color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.15); box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
    }
    .m-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 22px rgba(99, 102, 241, 0.45); }
    .m-btn-secondary {
      background: rgba(255, 255, 255, 0.05); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .m-btn-secondary:hover { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.2); transform: translateY(-1px); }

    .m-footer {
      position: relative; z-index: 10; padding: 20px clamp(20px, 5vw, 48px);
      display: flex; align-items: center; justify-content: space-between;
      border-top: 1px solid rgba(255, 255, 255, 0.04); color: #64748b;
      font-size: 0.8rem; font-family: 'Fira Code', monospace; flex-wrap: wrap; gap: 12px;
    }
    .m-links { display: flex; align-items: center; gap: 20px; }
    .m-links a { color: #94a3b8; text-decoration: none; transition: color 0.2s ease; }
    .m-links a:hover { color: #fff; }

    @media (max-width: 768px) {
      .m-tel-grid { grid-template-columns: 1fr; gap: 12px; }
      .m-profile-row { flex-direction: column; align-items: stretch; }
      .m-actions { width: 100%; }
      .m-btn { flex: 1; width: 100%; text-align: center; }
      .m-footer { flex-direction: column; align-items: center; text-align: center; }
    }
  `;
  document.head.appendChild(style);

  function createOverlay() {
    let overlay = document.getElementById('nexus-maintenance-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'nexus-maintenance-overlay';
      overlay.innerHTML = `
        <div class="m-glow" aria-hidden="true"></div>
        <div class="m-grid" aria-hidden="true"></div>
        <header class="m-header">
          <div class="m-brand">
            <span>ADHI.IS-A.DEV</span>
            <span class="m-brand-tag">v2.6</span>
          </div>
          <div class="m-capsule" role="status">
            <span class="m-pulse"></span>
            <span>SYSTEM UPGRADE IN PROGRESS</span>
          </div>
        </header>
        <main class="m-main">
          <div class="m-panel">
            <div class="m-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span>Architectural Maintenance Sprint</span>
            </div>
            <h1>Engineered for Resilience. Under Renovation.</h1>
            <p class="m-lead">
              We are fine-tuning distributed edge infrastructure, database connection pooling, and sub-second rendering pipelines. The engineering terminal will resume public operations shortly.
            </p>
            <div class="m-tel-grid">
              <div class="m-tel-card">
                <div class="m-tel-header">
                  <span class="m-tel-title">Edge Gateway</span>
                  <span class="m-dot m-dot-green"></span>
                </div>
                <div class="m-tel-val">Operational</div>
                <div class="m-tel-desc">Global CDN & DNS Routing Active</div>
              </div>
              <div class="m-tel-card">
                <div class="m-tel-header">
                  <span class="m-tel-title">Database Core</span>
                  <span class="m-dot m-dot-cyan"></span>
                </div>
                <div class="m-tel-val">Schema Syncing</div>
                <div class="m-tel-desc">Cold Backups & Migration Verified</div>
              </div>
              <div class="m-tel-card">
                <div class="m-tel-header">
                  <span class="m-tel-title">Engine Release</span>
                  <span class="m-dot m-dot-amber"></span>
                </div>
                <div class="m-tel-val">Active Deployment</div>
                <div class="m-tel-desc">Sub-second Latency Target</div>
              </div>
            </div>
            <div class="m-waveform">
              <span class="m-wave-txt">HEARTBEAT: ACTIVE</span>
              <svg class="m-wave-svg" viewBox="0 0 400 30" preserveAspectRatio="none">
                <path d="M0,15 L60,15 L75,3 L90,27 L105,8 L120,20 L135,15 L220,15 L235,5 L250,25 L265,12 L280,18 L295,15 L400,15" />
              </svg>
              <span class="m-wave-txt" id="m-latency">22ms</span>
            </div>
            <div class="m-profile-row">
              <div class="m-meta">
                <div class="m-avatar-wrap">
                  <img class="m-avatar" src="https://avatars.githubusercontent.com/u/154442004?v=4" alt="Adarsh B A" width="48" height="48">
                  <span class="m-online"></span>
                </div>
                <div>
                  <div class="m-name">Adarsh B A</div>
                  <div class="m-role">Full-Stack Engineer & Systems Architect</div>
                </div>
              </div>
              <div class="m-actions">
                <a href="mailto:contact@adhi.is-a.dev" class="m-btn m-btn-primary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <span>Send Secure Dispatch</span>
                </a>
                <a href="/status.html" class="m-btn m-btn-secondary">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                  <span>System Status</span>
                </a>
              </div>
            </div>
          </div>
        </main>
        <footer class="m-footer">
          <div>REALTIME TELEMETRY ACTIVE &bull; NODE: AP-SOUTH-1</div>
          <div class="m-links">
            <a href="https://github.com/developeradhi" target="_blank" rel="noopener">GitHub</a>
            <a href="https://linkedin.com/in/developeradhi" target="_blank" rel="noopener">LinkedIn</a>
            <a href="/status.html">System Health</a>
          </div>
        </footer>
      `;
      document.body.appendChild(overlay);

      const latEl = document.getElementById('m-latency');
      if (latEl) {
        setInterval(() => {
          const ms = Math.floor(18 + Math.random() * 12);
          latEl.textContent = ms + 'ms';
        }, 3000);
      }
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
        if (overlay) overlay.classList.add('active');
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
