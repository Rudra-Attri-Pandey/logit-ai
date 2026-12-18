/* Shared workout parser used by the Express server (via require) and the
 * browser (via <script>, exposing window.parseWorkout). One implementation
 * keeps the offline fallback in app.js in sync with the server parser. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.parseWorkout = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Returns { minutes, distance_km, kind } or null when no workout is present.
  function parseWorkout(text) {
    // Distance FIRST so "ran 5k" -> 5 km and can never fall through to a minutes parse.
    const dist = text.match(/(?:ran|run|running|jog(?:ged|ging)?|walk(?:ed|ing)?|cycl(?:ed|ing)|bik(?:ed|ing)|swam|swim(?:ming)?)\s*(\d+(?:\.\d+)?)\s*(k|km|kilometers?|kilometres?|miles?|mi\b|m\b|meters?|metres?)\b/i)
      || text.match(/(\d+(?:\.\d+)?)\s*(km|kilometers?|kilometres?)\b/i);
    let distanceKm = null;
    if (dist) {
      const v = parseFloat(dist[1]);
      const u = dist[2].toLowerCase();
      if (Number.isFinite(v) && v > 0) {
        if (u === 'k' || u.startsWith('km') || u.startsWith('kilom')) distanceKm = v;
        else if (u.startsWith('mi')) distanceKm = Math.round(v * 1.60934 * 100) / 100;
        else distanceKm = Math.round((v / 1000) * 100) / 100; // m / meters
      }
    }
    const kindM = text.match(/(running|jogging|run|ran|walk(?:ed|ing)?|cycl(?:ed|ing)|bik(?:ed|ing)|swim(?:ming)?|swam|gym|yoga|workout|hiit|cardio|lift(?:ed|ing)|training|trained|exercise)/i);
    const kind = kindM ? kindM[1].toLowerCase().replace(/^(ran|run)$/, 'run') : (distanceKm != null ? 'run' : null);

    // Duration (minutes). Unit is REQUIRED so a bare "5k" can never become "5m".
    let minutes = null;
    // Bare "30 min" / "20 minutes" only counts as workout duration when the text
    // already signals a workout (kind or distance). A standalone duration such as
    // "slept 90 minutes" is ambiguous and must not become a workout. The unit is
    // always captured so dur[2] is defined and validated.
    const dur = text.match(/(?:workout|gym|training|trained|exercise(?:d)?|yoga|hiit|cardio)\D{0,25}?(\d+(?:\.\d+)?)\s*(hours?|hrs?|h\b|minutes?|mins?|min\b)\b/i)
      || text.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?)\s*(?:of\s*)?(?:workout|gym|training|exercise|yoga)/i)
      || ((kind || distanceKm != null) ? text.match(/(\d+(?:\.\d+)?)\s*(minutes?|mins?|min)\b/i) : null);
    if (dur) {
      const v = parseFloat(dur[1]);
      const u = String(dur[2] || 'min').toLowerCase();
      if (Number.isFinite(v) && v > 0 && v <= 1440) {
        minutes = (u.startsWith('h')) ? Math.round(v * 60) : v;
      }
    }
    if (distanceKm == null && minutes == null) return null;
    return { minutes, distance_km: distanceKm, kind };
  }
  return parseWorkout;
});
