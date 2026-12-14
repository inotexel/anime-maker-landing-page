/* PostHog analytics. Classic script (this repo has no module setup); exposes window.arAnalytics.
   The project is shared with Whisperly, so every event carries app = APP. Never pass personal data to track(). */
(function () {
  var POSTHOG_KEY = 'phc_qk29WDvZqSjgVm2YeANN3mhkZoQc7UbbnLv689zjR9rF';
  var POSTHOG_HOST = 'https://us.i.posthog.com';
  var APP = 'AnimeRecap';

  /* Off without a real key, and off when the browser sends Do Not Track */
  var enabled = /^phc_/.test(POSTHOG_KEY) && navigator.doNotTrack !== '1';

  if (enabled) {
    /* Official PostHog loader snippet */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group identify setPersonProperties setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags resetGroups onFeatureFlags addFeatureFlagsHandler onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(POSTHOG_KEY, { api_host: POSTHOG_HOST, person_profiles: 'identified_only', capture_pageview: true, capture_pageleave: true, autocapture: true });
    window.posthog.register({ app: APP });
  }

  function track(event, props) {
    if (enabled) window.posthog.capture(event, props || {});
  }

  /* section_viewed: once per section per page view */
  function trackSections() {
    if (!enabled || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        track('section_viewed', { section: en.target.id });
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }

  window.arAnalytics = { track: track, trackSections: trackSections };
})();
