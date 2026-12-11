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
 *
 * FOLDER_NAMES: how Drive subfolder names are shown on the pages (Drive itself is not renamed).
 * The Drive name is shown next to it in grey when it differs. Names not listed: "_" becomes a space.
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

  // Subfolder name in Drive -> name on the page
  const FOLDER_NAMES = {
    '1.OnB': 'Onboard cameras',
    '2.Race': 'Race footage',
    'ITVs': 'Interviews',
    'Pre-Graphics': 'Pre-race graphics',
    'Team Lineups': 'Team line-ups',
    'Team lineups': 'Team line-ups',
    'Special_action': 'Special action',
    'VNR_Round 1-8': 'News Package 1/8'
  };
  // Folders the Apps Script shows under another name (Config.gs "sub"): page name -> real Drive name
  const DRIVE_NAMES = { 'Selects': '04.Selects' };
  // Patterns: Day_01 -> Day 1, GrA_R1 -> Group A · Race 1
  const PATTERNS = [
    [/^Day_0*(\d+)$/i, m => 'Day ' + m[1]],
    [/^Gr([A-D])_R(\d+)$/i, m => 'Group ' + m[1].toUpperCase() + ' · Race ' + m[2]]
  ];
  function folderName(seg) {
    if (FOLDER_NAMES[seg]) return FOLDER_NAMES[seg];
    for (const [re, fn] of PATTERNS) { const m = re.exec(seg); if (m) return fn(m); }
    return seg.replace(/_/g, ' ');
  }
  /** Subfolder path "Day_01/ITVs" -> { name: 'Day 1 / Interviews', drive: 'Day_01/ITVs' or '' when the same }. */
  function folderLabel(path) {
    const segs = (path || '').split('/').filter(Boolean);
    const name = segs.map(folderName).join(' / '), drive = segs.map(x => DRIVE_NAMES[x] || x).join('/');
    return { name, drive: drive.replace(/_/g, ' ') === name ? '' : drive };
  }

  return { DEFAULTS, FOLDER_NAMES, apply, version, folderName, folderLabel };
})();
