import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

if (existsSync('/input')) {
  throw new Error('Tests require /input to be absent so the programs read from stdin');
}

const entries = [
  fileURLToPath(new URL('./main.mjs', import.meta.url)),
  fileURLToPath(new URL('./main.ts', import.meta.url)),
];

function run(entry, input) {
  const result = spawnSync(process.execPath, [entry], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${entry} failed:\n${result.stderr}`);
  return result.stdout;
}

const cases = [
  {
    name: 'official sample',
    input: [
      { id: 1, user: { name: 'Ada', age: 30 } },
      { id: 2, user: { name: 'Bob, Jr.' }, active: true },
    ],
    expected: 'active,id,user.age,user.name\n,1,30,Ada\ntrue,2,,"Bob, Jr."\n',
  },
  { name: 'empty array', input: [], expected: '' },
  {
    name: 'arrays, nulls, quotes, and newlines',
    input: [
      { nested: { array: [1, null, { x: 'a,b' }], nil: null }, text: 'say "hi"\nnext' },
      { nested: { array: [] }, text: 'a\rb' },
    ],
    expected:
      'nested.array,nested.nil,text\n' +
      '"[1,null,{""x"":""a,b""}]",,"say ""hi""\nnext"\n' +
      '[],,"a\rb"\n',
  },
  {
    name: 'missing fields and sorted headers',
    input: [{ z: 0, nested: { b: false } }, { a: 'x', nested: { c: 2 } }],
    expected: 'a,nested.b,nested.c,z\n,false,,0\nx,,2,\n',
  },
  {
    name: 'quoted headers and empty objects',
    input: [{ 'a,b': 'value', empty: {} }, {}],
    expected: '"a,b"\nvalue\n\n',
  },
];

for (const entry of entries) {
  for (const test of cases) {
    assert.equal(run(entry, test.input), test.expected, `${entry}: ${test.name}`);
  }
  console.log(`${entry}: ${cases.length} tests passed`);
}

const large = Array.from({ length: 100000 }, (_, i) => ({
  id: i,
  user: { name: `user${i}`, active: i % 2 === 0 },
  tags: [i, 'tag'],
}));

for (const entry of entries) {
  const start = performance.now();
  const output = run(entry, large);
  const elapsed = performance.now() - start;
  assert.ok(output.startsWith('id,tags,user.active,user.name\n'));
  assert.equal(output.split('\n').length, large.length + 2);
  console.log(`${entry}: 100000 rows in ${elapsed.toFixed(1)} ms`);
}
