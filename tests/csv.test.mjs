import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadCsv } from '../src/utils/csv.ts';

function withMockedDom(t) {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  const originalDocument = globalThis.document;

  const state = {
    blobs: [],
    revokedUrls: [],
    link: null,
    clicked: 0,
  };

  URL.createObjectURL = (blob) => {
    state.blobs.push(blob);
    return `blob:mock-${state.blobs.length}`;
  };
  URL.revokeObjectURL = (url) => {
    state.revokedUrls.push(url);
  };
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'a');
      const link = {
        href: '',
        download: '',
        click() {
          state.clicked += 1;
        },
      };
      state.link = link;
      return link;
    },
  };

  t.after(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    if (originalDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
  });

  return state;
}

test('downloadCsv handles empty headers and empty rows', async (t) => {
  const dom = withMockedDom(t);

  downloadCsv('empty.csv', [], []);
  assert.equal(dom.blobs.length, 1);
  assert.equal(await dom.blobs[0].text(), '');
  assert.equal(dom.blobs[0].type, 'text/csv;charset=utf-8');
  assert.equal(dom.clicked, 1);
  assert.deepEqual(dom.revokedUrls, ['blob:mock-1']);
});

test('downloadCsv handles headers with no data rows and empty string cells', async (t) => {
  const dom = withMockedDom(t);

  downloadCsv('headers-only.csv', ['Title', 'Difficulty'], []);
  assert.equal(await dom.blobs[0].text(), '"Title","Difficulty"');

  downloadCsv('empty-cells.csv', ['Title', 'Notes'], [['Two Sum', '']]);
  assert.equal(await dom.blobs[1].text(), '"Title","Notes"\n"Two Sum",""');
});

test('downloadCsv quotes and escapes commas, double quotes, newlines, and numbers', async (t) => {
  const dom = withMockedDom(t);

  downloadCsv(
    'problems.csv',
    ['ID', 'Title', 'Topics'],
    [
      [1, 'Say "Hello"', 'Array, Hash Table'],
      [0, 'Multi\nLine', 'DP'],
    ]
  );

  const expected = [
    '"ID","Title","Topics"',
    '"1","Say ""Hello""","Array, Hash Table"',
    '"0","Multi\nLine","DP"',
  ].join('\n');
  assert.equal(await dom.blobs[0].text(), expected);
});

test('downloadCsv neutralizes formula injection prefixes without altering safe cells', async (t) => {
  const dom = withMockedDom(t);

  downloadCsv(
    'formulas.csv',
    ['Formula', 'Safe'],
    [
      ['=SUM(A1:A2)', 'a=b'],
      ['+1+1', 'c++'],
      ['-cmd', 'two-sum'],
      ['@IMPORT', 'user@example.com'],
      ['\tindented', 'normal'],
      ['\rcarriage', 'plain'],
      [-5, 42],
    ]
  );

  const expected = [
    '"Formula","Safe"',
    '"\'=SUM(A1:A2)","a=b"',
    '"\'+1+1","c++"',
    '"\'-cmd","two-sum"',
    '"\'@IMPORT","user@example.com"',
    '"\'\tindented","normal"',
    '"\'\rcarriage","plain"',
    '"\'-5","42"',
  ].join('\n');
  assert.equal(await dom.blobs[0].text(), expected);
});

test('downloadCsv sanitizes unsafe characters in the download filename', (t) => {
  const dom = withMockedDom(t);

  downloadCsv('my/company?name=foo&bar=1.csv', ['Title'], [['Two Sum']]);
  assert.equal(dom.link.download, 'my_company_name_foo_bar_1.csv');
  assert.equal(dom.link.href, 'blob:mock-1');
  assert.equal(dom.clicked, 1);
  assert.deepEqual(dom.revokedUrls, ['blob:mock-1']);

  downloadCsv('valid_File-01.csv', ['Title'], []);
  assert.equal(dom.link.download, 'valid_File-01.csv');
});
