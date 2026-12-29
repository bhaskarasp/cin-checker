import { STATES, TYPES, STATE_HINTS } from './codes.js';

export const clean = raw => String(raw).toUpperCase()
  .replace(/[\s\u200B-\u200D\uFEFF"'`“”‘’]/g, '')
  .replace(/[‐‑‒–—−]/g, '-')
  .replace(/[,;.]+$/, '');

const DIGIT_FOR = { O:'0', I:'1', L:'1', S:'5', B:'8', Z:'2' };
const LETTER_FOR = { '0':'O', '1':'I', '5':'S', '8':'B', '2':'Z' };

// Sections: [name, first position, length, 'A' letters or '9' digits]
const CIN_SECTIONS = [
  ['Industry code', 2, 5, '9'], ['State code', 7, 2, 'A'], ['Year', 9, 4, '9'],
  ['Company type', 13, 3, 'A'], ['Registration number', 16, 6, '9']
];
const LLPIN_SECTIONS = [['Prefix', 1, 3, 'A'], ['Serial number', 5, 4, '9']];

// One or two wrong characters get typo hints; more get one line for the section
function checkSections(id, sections, errors) {
  for (const [name, start, len, kind] of sections) {
    const [ok, word, hints] = kind === '9' ? [/\d/, 'digit', DIGIT_FOR] : [/[A-Z]/, 'letter', LETTER_FOR];
    const bad = [];
    for (let p = start; p < start + len; p++) if (!ok.test(id[p - 1])) bad.push(p);
    if (bad.length > 2) errors.push(`${name} (pos ${start}–${start + len - 1}) must be ${len} ${word}s`);
    else for (const p of bad) {
      const c = id[p - 1];
      errors.push(`Position ${p} should be a ${word}, found "${c}"${hints[c] ? `. Did you mean ${hints[c]}?` : ''}`);
    }
  }
}

export function summarize(results) {
  const n = kind => results.filter(r => r.kind === kind).length;
  const s = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  return `Checked ${s(results.length, 'line')}: ${s(n('Company'), 'company CIN')}, ${s(n('LLP'), 'LLPIN')}, ${n('')} unrecognised.`;
}

export function validate(raw, year = new Date().getFullYear()) {
  let id = clean(raw);
  const r = { input: String(raw).trim(), id, kind: '', listing: '', state: '', year: '', type: '', errors: [], warnings: [], notes: [] };
  const done = () => {
    r.status = r.errors.length ? 'invalid' : r.warnings.length ? 'warning' : 'valid';
    return r;
  };

  if (!id) { r.errors.push('Empty line'); return done(); }
  if (/^F-?\d{4,6}$/.test(id)) {
    r.errors.push('Looks like a foreign company or LLP registration number, which is not supported');
    return done();
  }
  if (/[A-Z]/.test(id.slice(0, 3)) && /^[A-Z0-9]{3}-?[A-Z0-9]{4}$/.test(id)) {
    r.kind = 'LLP';
    if (!id.includes('-')) {
      id = r.id = `${id.slice(0, 3)}-${id.slice(3)}`;
      r.notes.push('Hyphen added');
    }
    checkSections(id, LLPIN_SECTIONS, r.errors);
    return done();
  }
  if (id.length !== 21) {
    r.errors.push(`A CIN has 21 characters, this has ${id.length}. An LLPIN looks like AAA-1234.`);
    return done();
  }

  r.kind = 'Company';
  if (!'LU'.includes(id[0])) r.errors.push(`Position 1 should be L (listed) or U (unlisted), found "${id[0]}"`);
  else r.listing = id[0] === 'L' ? 'Listed' : 'Unlisted';
  checkSections(id, CIN_SECTIONS, r.errors);

  const st = id.slice(6, 8), yr = id.slice(8, 12), type = id.slice(12, 15);
  if (/^[A-Z]{2}$/.test(st)) {
    if (STATES[st]) r.state = STATES[st];
    else r.errors.push(`Unknown state code "${st}"${STATE_HINTS[st] ? `. MCA uses ${STATE_HINTS[st]}` : ''}`);
  }
  if (/^\d{4}$/.test(yr)) {
    if (+yr < 1850 || +yr > year) r.errors.push(`Year ${yr} is outside 1850 to ${year}`);
    else r.year = yr;
  }
  if (/^[A-Z]{3}$/.test(type)) {
    if (TYPES[type]) r.type = TYPES[type];
    else r.errors.push(`Unknown company type "${type}"`);
  }
  if (id.slice(15) === '000000') r.warnings.push('Registration number is 000000');
  if (id[0] === 'L' && ['PTC', 'OPC'].includes(type))
    r.warnings.push(`Marked listed, but ${type} is a private company type. Check on MCA.`);
  return done();
}

export function validateList(text, year) {
  const seen = new Map(), out = [];
  text.split(/\r\n|\r|\n/).forEach((line, i) => {
    if (!clean(line)) return;
    const r = validate(line, year);
    r.line = i + 1;
    if (seen.has(r.id)) {
      r.warnings.push(`Duplicate of line ${seen.get(r.id)}`);
      if (r.status === 'valid') r.status = 'warning';
    } else seen.set(r.id, r.line);
    out.push(r);
  });
  return out;
}

// Quote every cell and neutralise spreadsheet formulas
const cell = v => {
  let s = String(v);
  if (/^[=+\-@\t]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
export const toCSV = rows => [
  ['Line','Input','CIN / LLPIN','Result','Entity','Listing','State','Year','Company type','Details'],
  ...rows.map(r => [r.line, r.input, r.id, r.status, r.kind, r.listing, r.state, r.year, r.type,
    [...r.errors, ...r.warnings, ...r.notes].join('; ')])
].map(row => row.map(cell).join(',')).join('\r\n');
