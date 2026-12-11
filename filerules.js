/**
 * Shared file display rules for Media and Teams (sailors.media).
 * Loaded by every Media and Teams page before app.js: <script src="/teams/filerules.js?v=…">.
 * Change the rules here, once, for both sites.
 *
 * DEFAULTS apply to every round. A round may override them in rounds.json:
 *   "1-16": { …, "fileRules": { "roundOnly": ["Anthems"] } }
 *
 *   roundOnly      sections (folder labels) that list only files of teams playing in the round
 *                  (team codes from the round's groups in rounds.json)
 *   latestVersion  sections that keep one file per team: the highest _vN in the name
 *                  (_v02 = 2, no _v = 0), on a tie the newest file
 */
window.FileRules = (function () {
  const DEFAULTS = { roundOnly: ['Anthems', 'Athlete Portraits'], latestVersion: ['Anthems'] };
  const version = n => { const m = /_v0*(\d+)(?!\d)/i.exec(n || ''); return m ? +m[1] : 0; };

  /** files: the page's file list; round: { groups, fileRules } of the page's round. Returns a new list. */
  function apply(files, round) {
    const r = Object.assign({}, DEFAULTS, (round && round.fileRules) || {});
    const teams = new Set([].concat(...Object.values((round && round.groups) || {})));
    let out = files.filter(f => !r.roundOnly.includes(f.c) || (f.t || []).some(t => teams.has(t)));
    const best = {};
    out.forEach(f => {
      if (!r.latestVersion.includes(f.c)) return;
      const t = f.t || [], k = f.c + '|' + (t.find(x => teams.has(x)) || t[0] || f.n), o = best[k];
      if (!o || version(f.n) > version(o.n) || (version(f.n) === version(o.n) && (f.d || '') > (o.d || ''))) best[k] = f;
    });
    const keep = new Set(Object.values(best));
    return out.filter(f => !r.latestVersion.includes(f.c) || keep.has(f));
  }

  return { DEFAULTS, apply, version };
})();
