(function () {
  const w = window;
  const d = document;
  const s = sessionStorage;
  const WEBHOOK =
    'https://script.google.com/macros/s/AKfycbzOtR67lJquBLOUxDrZ164tfUPb-Ly-TSRvjwApVKmDbgeY5fnh5VLSGYNJH94Ag-3D5Q/exec';

  function detectBrowserName(ua) {
    if (/Edg\//i.test(ua)) return 'Edge';
    if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
    if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'Chrome';
    if (/Firefox\//i.test(ua)) return 'Firefox';
    if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
    return 'Other';
  }

  function detectDeviceType(ua, width) {
    if (/Tablet|iPad/i.test(ua) || (width >= 768 && width <= 1024 && /Android/i.test(ua))) {
      return 'Tablet';
    }
    if (/Mobi|Android|iPhone|iPod/i.test(ua) || width < 768) return 'Mobile';
    return 'Desktop';
  }

  // Capture referral & UTM source before stripping query params
  const params = new URLSearchParams(w.location.search);
  const rawReferrer = d.referrer || '';
  let referrerHost = 'direct';
  if (rawReferrer) {
    try {
      referrerHost = new URL(rawReferrer).hostname || 'unknown';
    } catch (e) {
      referrerHost = 'unknown';
    }
  }
  const refParam = params.get('ref') || '';
  const utmSource = params.get('utm_source') || '';
  const utmMedium = params.get('utm_medium') || '';
  const utmCampaign = params.get('utm_campaign') || '';
  const detectedSource = utmSource || refParam || referrerHost || 'direct';

  // 1. Send redirect/referral source to Google Analytics 4 once per session
  if (!s.getItem('_ga_ref_sent')) {
    const sendToGA = () => {
      if (typeof w.gtag === 'function') {
        w.gtag('set', 'user_properties', {
          initial_referrer: detectedSource,
        });
        w.gtag('event', 'referral_source', {
          referrer_host: referrerHost,
          page_referrer: rawReferrer || 'direct',
          detected_source: detectedSource,
          ref_param: refParam || '(none)',
          utm_source: utmSource || '(none)',
          utm_medium: utmMedium || '(none)',
          utm_campaign: utmCampaign || '(none)',
          landing_page: w.location.pathname || '/',
        });
        try {
          s.setItem('_ga_ref_sent', '1');
        } catch (e) {}
      }
    };
    sendToGA();
    setTimeout(sendToGA, 1500);
  }

  // 2. Full unified Portfolio Analytics -> Google Sheets ("Portfolio Analytics" tab)
  const sessionKey = '_portfolio_v_log_' + (w.location.pathname || '/');
  if (!s.getItem(sessionKey)) {
    try {
      s.setItem(sessionKey, '1');
    } catch (e) {}

    const logVisit = async () => {
      let ip = 'Unknown';
      let city = 'Unknown';
      let region = 'Unknown';
      let country = 'Unknown';
      let org = 'Unknown';
      let apiTimezone = 'Unknown';

      try {
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok) {
          const data = await res.json();
          if (!data.error) {
            ip = data.ip || 'Unknown';
            city = data.city || 'Unknown';
            region = data.region || 'Unknown';
            country = data.country_name || 'Unknown';
            org = data.org || 'Unknown';
            apiTimezone = data.timezone || 'Unknown';
          }
        }
      } catch (e) {}

      if (ip === 'Unknown') {
        try {
          const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
          if (res.ok) {
            const data = await res.json();
            ip = data.ip || 'Unknown';
            city = data.city || 'Unknown';
            region = data.region || 'Unknown';
            country = data.country || 'Unknown';
            org = data.organization_name || data.organization || 'Unknown';
            apiTimezone = data.timezone || 'Unknown';
          }
        } catch (e) {}
      }

      const nav = navigator;
      const ua = nav.userAgent || 'Unknown';
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
      const vpnStatus =
        apiTimezone !== 'Unknown' && apiTimezone !== timezone
          ? 'VPN/Proxy Detected (IP: ' + apiTimezone + ' vs Browser: ' + timezone + ')'
          : 'Clean';

      let battery = 'Unknown';
      try {
        if (nav.getBattery) {
          const batt = await nav.getBattery();
          battery = Math.round(batt.level * 100) + '% (' + (batt.charging ? 'Charging' : 'Unplugged') + ')';
        }
      } catch (e) {}

      let isReturning = 'New';
      let visitCount = 1;
      try {
        const stored = parseInt(localStorage.getItem('_portfolio_visit_count') || '0', 10);
        if (stored > 0) {
          isReturning = 'Returning';
          visitCount = stored + 1;
        }
        localStorage.setItem('_portfolio_visit_count', String(visitCount));
      } catch (e) {}

      const payload = new FormData();
      payload.append('form_type', 'portfolio_analytics');
      payload.append('sheet_name', 'Portfolio Analytics');
      payload.append('source_site', 'adhi.is-a.dev');
      payload.append('local_time', new Date().toLocaleString());
      payload.append('page_title', d.title || 'Unknown');
      payload.append('current_page', w.location.href);
      payload.append('referrer', rawReferrer || 'Direct');
      payload.append('detected_source', detectedSource);
      payload.append('ref_param', refParam || '(none)');
      payload.append('utm_source', utmSource || '(none)');
      payload.append('utm_medium', utmMedium || '(none)');
      payload.append('utm_campaign', utmCampaign || '(none)');
      payload.append('is_returning', isReturning);
      payload.append('visit_count', String(visitCount));
      payload.append('ip', ip);
      payload.append('city', city);
      payload.append('region', region);
      payload.append('country', country);
      payload.append('org', org);
      payload.append('vpn_status', vpnStatus);
      payload.append('device_type', detectDeviceType(ua, w.innerWidth));
      payload.append('browser_name', detectBrowserName(ua));
      payload.append('browser_info', ua);
      payload.append('os', nav.platform || 'Unknown');
      payload.append(
        'screen_res',
        w.screen.width && w.screen.height ? w.screen.width + 'x' + w.screen.height : 'Unknown'
      );
      payload.append('viewport_size', w.innerWidth + 'x' + w.innerHeight);
      payload.append('pixel_ratio', String(w.devicePixelRatio || 1));
      payload.append('color_depth', (w.screen.colorDepth || 24) + '-bit');
      payload.append(
        'cpu_cores',
        nav.hardwareConcurrency ? nav.hardwareConcurrency + ' Cores' : 'Unknown'
      );
      payload.append('ram', nav.deviceMemory ? nav.deviceMemory + ' GB' : 'Unknown');
      payload.append('touch', nav.maxTouchPoints > 0 ? 'Touch Device' : 'Mouse Only');
      payload.append(
        'theme',
        w.matchMedia && w.matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark Mode' : 'Light Mode'
      );
      payload.append(
        'prefers_reduced_motion',
        w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Yes' : 'No'
      );
      payload.append('timezone', timezone);
      payload.append('language', nav.language || 'Unknown');
      payload.append('connection', nav.connection && nav.connection.effectiveType ? nav.connection.effectiveType : 'Unknown');
      payload.append('speed', nav.connection && nav.connection.downlink ? nav.connection.downlink + ' Mbps' : 'Unknown');
      payload.append('rtt_ms', nav.connection && nav.connection.rtt ? nav.connection.rtt + ' ms' : 'Unknown');
      payload.append('save_data', nav.connection && nav.connection.saveData ? 'Yes' : 'No');
      payload.append('battery', battery);
      payload.append('cookies_enabled', nav.cookieEnabled ? 'Yes' : 'No');
      payload.append('do_not_track', nav.doNotTrack === '1' ? 'Enabled' : 'Off');
      payload.append('visibility', d.hidden ? 'Background Tab' : 'Active on Screen');

      let gpuRenderer = 'Unknown';
      try {
        const canvas = d.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (gl) {
          const dbg = gl.getExtension('WEBGL_debug_renderer_info');
          if (dbg) {
            gpuRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'Unknown');
          }
        }
      } catch (e) {}

      let pageLoadMs = 'Unknown';
      try {
        const navEntry = w.performance && w.performance.getEntriesByType && w.performance.getEntriesByType('navigation')[0];
        if (navEntry && navEntry.loadEventEnd > 0) {
          pageLoadMs = Math.round(navEntry.loadEventEnd) + ' ms';
        }
      } catch (e) {}

      payload.append('gpu_renderer', gpuRenderer);
      payload.append('is_bot_hint', nav.webdriver ? 'Yes (WebDriver)' : 'No');
      payload.append('page_load_ms', pageLoadMs);
      payload.append('online_status', nav.onLine ? 'Online' : 'Offline');

      fetch(WEBHOOK, {
        method: 'POST',
        body: payload,
        mode: 'no-cors',
        keepalive: true,
      }).catch(() => null);
    };

    // Engagement beacon -> "Portfolio Stealth" tab (scroll depth + time on page)
    const startTs = Date.now();
    let maxScrollPct = 0;
    let engagementSent = false;
    w.addEventListener('scroll', () => {
      const docHeight = d.documentElement.scrollHeight - w.innerHeight;
      if (docHeight <= 0) {
        maxScrollPct = 100;
        return;
      }
      const pct = Math.min(100, Math.round((w.scrollY / docHeight) * 100));
      if (pct > maxScrollPct) maxScrollPct = pct;
    }, { passive: true });
    w.addEventListener('pagehide', () => {
      if (engagementSent) return;
      engagementSent = true;
      const secs = Math.max(1, Math.round((Date.now() - startTs) / 1000));
      try {
        const p = new FormData();
        p.append('form_type', 'portfolio_stealth');
        p.append('sheet_name', 'Portfolio Stealth');
        p.append('source_site', 'adhi.is-a.dev');
        p.append('current_page', w.location.href);
        p.append('page_title', d.title || 'Unknown');
        p.append('time_on_page_sec', secs + 's');
        p.append('max_scroll_pct', maxScrollPct + '%');
        p.append('is_bot_hint', navigator.webdriver ? 'Yes (WebDriver)' : 'No');
        navigator.sendBeacon(WEBHOOK, p);
      } catch (e) {}
    });

    setTimeout(logVisit, 500);
  }

  // 3. Clean tracking query params AFTER GA4 and Sheets have read them
  if (w.location.search) {
    setTimeout(() => {
      try {
        const u = new URL(w.location.href);
        const strip = [
          'fbclid',
          'gclid',
          'ref',
          'utm_source',
          'utm_medium',
          'utm_campaign',
          'utm_term',
          'utm_content',
        ];
        let changed = false;
        strip.forEach((p) => {
          if (u.searchParams.has(p)) {
            u.searchParams.delete(p);
            changed = true;
          }
        });
        if (changed) w.history.replaceState({}, d.title, u.toString());
      } catch (e) {}
    }, 2500);
  }
})();
