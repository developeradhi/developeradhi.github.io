(function () {
  const w = window;
  const d = document;
  const s = sessionStorage;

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
        try { s.setItem('_ga_ref_sent', '1'); } catch (e) {}
      }
    };
    sendToGA();
    // Retry once after deferred scripts load
    setTimeout(sendToGA, 1500);
  }

  // 2. Existing Google Sheets visitor tracking log
  if (!s.getItem('v_log')) {
    try {
      const f = new FormData();
      f.append('form_type', 'visitor_tracking_log');
      f.append('subject', 'New Visitor Source Tracked');
      f.append('full_url', w.location.href);
      f.append('referrer', rawReferrer || 'Direct Traffic');
      fetch(
        atob(
          'aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J5eVJIby14dFdUSHJWWkFweHN2V2NwQXRZRVU3ZkItRTlMaklJcTJYMHBZV0NuQjU0NGY2SkRQbkVWR1pQcXh5YVB5QS9leGVj'
        ),
        { method: 'POST', body: f }
      ).catch(() => null);
      s.setItem('v_log', '1');
    } catch (e) {}
  }

  // 3. Clean tracking query params AFTER GA4 has read them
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
