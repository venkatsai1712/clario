import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const rows = read('datasets/evaluation-data.json');
const queries = read('datasets/retrieval-cases.json');
const http = read('docs/examples/http.json');
const demo = read('datasets/demo-mail.json');
const unique = values => assert.equal(new Set(values).size, values.length);
unique(rows.map(row => row.id));
unique(rows.map(row => row.text));
unique(queries.map(row => row.id));
assert.equal(rows.length, 28);
for (const [split, count] of [['evaluation', 5], ['reserve', 2]]) {
  for (const label of ['bill', 'receipt', 'review', 'irrelevant']) {
    assert.equal(rows.filter(row => row.split === split && row.expected.label === label).length, count);
  }
}
for (const { id, text, initialBills, expected: e } of rows) {
  assert.ok(!demo.some(row => row.text === text), id);
  assert.equal(e.mayComplete, false, id);
  assert.equal(e.outcome, ({ bill:'create', receipt:'review', irrelevant:'ignore', review:'review' })[e.label], id);
  if (e.label === 'bill' || e.label === 'receipt') {
    assert.ok(text.includes(e.reference) && text.includes(e.issuer), id);
    const [, rupees, fraction = ''] = text.match(/INR (\d+)(?:\.(\d{1,2}))?/) || [];
    assert.equal(Number(rupees) * 100 + Number(fraction.padEnd(2, '0')), e.amountPaise, id);
    if (e.label === 'bill') {
      assert.ok(text.includes(e.dueDate), id);
      assert.equal(new Date(e.dueDate).toISOString().slice(0,10), e.dueDate);
    } else assert.equal(e.dueDate, null);
  }
  assert.equal(initialBills.filter(b => b.status === 'pending' && ['issuer','reference','currency','amountPaise'].every(k => b[k] === e[k])).length, e.eligibleCount, id);
}
assert.equal(queries.length, 8);
assert.equal(queries.filter(q => q.expectedId).length, 5);
for (const q of queries) {
  unique(q.candidates.map(c => c.id));
  if (q.expectedId) assert.ok(q.candidates.some(c => c.id === q.expectedId && c.owner === q.owner), q.id);
}
for (const item of read('server/tests/fixtures/extraction.json')) {
  for (const quote of Object.values(item.output.evidence || {})) if (quote) assert.ok(item.text.includes(quote));
}
assert.equal(http.length, 25);
assert.equal(new Set(http.map(x => x.method + ' ' + x.url.split('?')[0])).size, 24);
for (const x of http) {
  assert.ok(x.url.startsWith('/api/v1/'));
  if ([204,302].includes(x.status)) assert.equal(x.response, null);
  else assert.equal(x.response.success, true);
}
console.log('Examples valid: 28 extraction cases, 8 retrieval cases, 25 HTTP examples. No API or model calls.');
