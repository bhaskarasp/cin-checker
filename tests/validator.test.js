import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate, validateList, summarize, toCSV } from '../js/validator.js';

const v = s => validate(s, 2026);

test('decodes a valid CIN', () => {
  const r = v(' l17110mh1973plc019786, ');
  assert.equal(r.status, 'valid');
  assert.deepEqual([r.listing, r.state, r.year, r.type], ['Listed', 'Maharashtra', '1973', 'Public limited']);
});
test('shows parent state for ROC codes', () => {
  assert.equal(v('U72900PN2012FTC145395').state, 'Maharashtra (ROC Pune)');
  assert.equal(v('U62011DC2026PTC251929').state, 'Delhi (ROC Delhi-II)');
});
test('explains exact CIN errors', () => {
  assert.match(v('U72900CG2019PTC012345').errors[0], /uses CT/);
  assert.match(v('U72900DL2O19PTC012345').errors[0], /Position 10.*mean 0/);
  assert.match(v('U12345MH2020PTC12').errors[0], /this has 17/);
  assert.match(v('U72900DL2027PTC012345').errors[0], /outside/);
  assert.match(v('X72900DL2019ABC012345').errors.join(' '), /Position 1 .*company type "ABC"/);
});
test('handles LLPINs and foreign numbers', () => {
  assert.equal(v('AAB-1234').status, 'valid');
  assert.equal(v('aab1234').id, 'AAB-1234');
  assert.equal(v('AAB-12O4').status, 'invalid');
  assert.match(v('F00471').errors[0], /foreign/);
});
test('warnings, duplicates, blank lines', () => {
  assert.equal(v('L72900MH2015PTC123456').status, 'warning');
  const r = validateList('\nAAB-1234\n\nAAB1234\n', 2026);
  assert.equal(r.length, 2);
  assert.match(r[1].warnings[0], /line 2/);
  assert.deepEqual(validateList('  \n ', 2026), []);
});
test('handles 5,000 lines', () => {
  assert.equal(validateList('AAB-1234\n'.repeat(5000), 2026).length, 5000);
});
test('CSV neutralises formulas', () => {
  assert.match(toCSV(validateList('=1+1', 2026)), /"'=1\+1"/);
});

test('pure numbers are not LLPINs', () => {
  for (const s of ['1234567', '123-4567']) {
    const r = v(s);
    assert.deepEqual([r.id, r.kind, r.status, r.notes], [s, '', 'invalid', []]);
  }
});
test('groups errors by section', () => {
  const e = v('X'.repeat(21)).errors;
  assert.equal(e.length, 6);
  assert.ok(e.includes('Industry code (pos 2–6) must be 5 digits'));
  assert.ok(e.includes('Registration number (pos 16–21) must be 6 digits'));
  assert.equal(v('U72900DL2019PTC0123OO').errors.length, 2);
});
test('summary adds up and uses singular and plural', () => {
  const r = validateList('L17110MH1973PLC019786\nAAB-1234\n1234567', 2026);
  assert.equal(summarize(r), 'Checked 3 lines: 1 company CIN, 1 LLPIN, 1 unrecognised.');
});
