import { validateList, summarize, toCSV } from './validator.js';

const SAMPLE = `L17110MH1973PLC019786
U72900KA2015PTC123456
U72900PN2012FTC145395
U62011UW2026PTC251929
AAB-1234
L72900MH2015PTC123456
U72900CG2019PTC012345
U72900DL2O19PTC012345
U12345MH2020PTC12`;
const PAGE = 300;
const LABELS = { all: 'All', valid: 'Valid', warning: 'Warnings', invalid: 'Invalid' };
const $ = id => document.getElementById(id);
let results = [], filter = 'all', limit = PAGE;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const shown = () => results.filter(r => filter === 'all' || r.status === filter);

function row(r) {
  const tr = el('tr', r.status);
  // Each cell holds one wrapper, so the phone layout is always label + content
  const td = (label, ...content) => {
    const cell = el('td'), box = el('div');
    cell.dataset.label = label;
    if (!content[0]) cell.className = 'none';
    box.append(...(content[0] ? content : ['—']));
    cell.append(box);
    tr.append(cell);
    return box;
  };
  td('CIN / LLPIN', el('code', '', r.id), el('small', '', `Line ${r.line}`));
  const res = td('Result', el('span', 'badge', r.status === 'warning' ? 'Warning' : LABELS[r.status]));
  [...r.errors, ...r.warnings, ...r.notes].forEach(m => res.append(el('p', '', m)));
  td('Entity', r.kind); td('Listing', r.listing); td('State', r.state); td('Year', r.year); td('Company type', r.type);
  return tr;
}

function render() {
  const list = shown();
  for (const b of $('tabs').children) {
    const k = b.dataset.filter;
    b.textContent = `${LABELS[k]} ${k === 'all' ? results.length : results.filter(r => r.status === k).length}`;
    b.setAttribute('aria-pressed', k === filter);
  }
  $('rows').replaceChildren(...list.slice(0, limit).map(row));
  $('none').hidden = list.length > 0;
  $('more').hidden = list.length <= limit;
  $('more').textContent = `Show more (${list.length - limit} left)`;
  $('export').disabled = !list.length;
}

function check() {
  results = validateList($('input').value);
  filter = 'all'; limit = PAGE;
  $('results').hidden = !results.length;
  if (!results.length) {
    $('message').textContent = 'Paste at least one CIN or LLPIN, one per line, or load the sample.';
    $('input').focus();
    return;
  }
  $('message').textContent = summarize(results);
  render();
}

$('check').onclick = check;
$('sample').onclick = () => { $('input').value = SAMPLE; check(); };
$('clear').onclick = () => {
  $('input').value = ''; results = []; $('results').hidden = true; $('message').textContent = ''; $('input').focus();
};
$('input').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) check(); };
$('tabs').onclick = e => {
  const k = e.target.dataset.filter;
  if (k) { filter = k; limit = PAGE; render(); }
};
$('more').onclick = () => { limit += PAGE; render(); };
$('export').onclick = () => {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + toCSV(shown())], { type: 'text/csv;charset=utf-8' }));
  a.download = `cin-check-${filter}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
