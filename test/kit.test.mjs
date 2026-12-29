import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';

// Exercise the bundled implementation rather than maintaining a second copy.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const core = html.match(/<script id="core">([\s\S]+?)<\/script>/)[1];
const k = Function(core + '\nreturn Kit;')();
const demo = ['chatgpt', 'claude'].flatMap((name) =>
  JSON.parse(readFileSync(new URL('../examples/' + name + '.json', import.meta.url), 'utf8'))
);
const file = (obj, name = 'conversations.json') => new File([JSON.stringify(obj)], name);
const message = (text, role = 'user') => ({ text, role });
const gpt = (text, parent = null, role = 'user') => ({
  parent,
  message: { author: { role }, content: { content_type: 'text', parts: [text] } },
});

test('the built-in examples match the JSON fixtures in the repository', () => {
  assert.deepEqual([...k.sampleFiles('chatgpt'), ...k.sampleFiles('claude')], demo);
  for (const zh of [false, true]) {
    const chat = k.normalize(k.sampleFiles('chatgpt', zh)[0]);
    assert.equal(k.matchingPath(chat, 'JSONL'), 0);
    assert.equal(k.matchingPath(chat, 'warehouse'), 1);
    assert.deepEqual(
      k.sampleFiles('claude', zh).map((c) => k.branch(k.normalize(c), 0).length),
      [4, 2]
    );
  }
});
test('Claude follows each edited question back to the same starting messages', () => {
  for (const zh of [false, true]) {
    const chat = k.normalize(k.sampleFiles('claude', zh)[0]);
    assert.equal(chat.leaves.length, 3);
    const commands = ['--follow', '-p', '-3'];
    for (const [i, flag] of commands.entries()) {
      const { messages, forks } = k.trace(chat, i);
      assert.deepEqual(
        messages.slice(0, 2).map((m) => m.id),
        ['one', 'two']
      );
      assert.equal(forks[0].at, 2);
      assert.equal(forks[0].choices.length, 3);
      const [doc] = k.split(messages, 4000, zh);
      assert(doc.includes('git log ' + flag + ' -- app.js'));
      assert.equal(commands.filter((v) => doc.includes('git log ' + v + ' -- app.js')).length, 1);
      assert(doc.startsWith(zh ? '# 对话记录' : '# Transcript'));
    }
  }
});
test('ChatGPT keeps active and edited questions on separate branches', () => {
  const chat = k.normalize(demo[0]);
  assert.deepEqual(
    k.branch(chat, 0).map((m) => m.id),
    ['a', 'b', 'c', 'f']
  );
  assert.deepEqual(
    k.branch(chat, 1).map((m) => m.id),
    ['a', 'b', 'd', 'e']
  );
  assert(k.matches(chat, '  WAREhouse '));
  assert(!k.matches(chat, 'mars'));
});
test('hidden, system and tool messages never appear in the transcript', () => {
  const hidden = gpt('private', 'a');
  hidden.message.metadata = { is_visually_hidden_from_conversation: true };
  const chat = k.normalize({
    mapping: {
      a: gpt('internal', null, 'system'),
      h: hidden,
      t: gpt('tool result', 'h', 'tool'),
      b: gpt('public', 't'),
    },
  });
  assert.deepEqual(
    k.branch(chat, 0).map((m) => m.text),
    ['public']
  );
  assert(!k.matches(chat, 'private'));
});
test('Claude uses visible blocks, omits tools, isolates retries and handles linear history', () => {
  const chat = k.normalize({
    current_leaf_message_uuid: 'b',
    chat_messages: [
      { uuid: 'a', parent_message_uuid: '0000', sender: 'human', text: 'start' },
      {
        uuid: 'b',
        parent_message_uuid: 'a',
        sender: 'assistant',
        text: 'duplicate',
        content: [
          { type: 'text', text: 'chosen' },
          { type: 'thinking', text: 'private' },
          { type: 'tool_result', text: 'secret' },
        ],
      },
      { uuid: 'c', parent_message_uuid: 'a', sender: 'assistant', text: 'fallback' },
    ],
  });
  assert.deepEqual(
    k.branch(chat, 0).map((m) => m.text),
    ['start', 'chosen']
  );
  assert.deepEqual(
    k.branch(chat, 1).map((m) => m.text),
    ['start', 'fallback']
  );
  assert.equal(k.branch(k.normalize(demo[2]), 0).length, 2);
});
test('detects cyclic ancestry', () => {
  assert.throws(() => k.normalize({ mapping: { a: gpt('A', 'b'), b: gpt('B', 'a') } }), /cycle/);
});
test('search can find a sibling branch without mixing its messages', () => {
  const c = k.normalize(demo[0]);
  assert.equal(k.matchingPath(c, 'WAREHOUSE'), 1);
  assert.equal(k.matchingPath(c, 'JSONL'), 0);
});
test('private messages stay excluded after changing branches and revisiting a conversation', () => {
  const chat = k.normalize(demo[0]),
    other = k.normalize(demo[0]);
  const ids = (chat, i) => k.selected(chat, k.branch(chat, i)).map((m) => m.id);
  k.select(chat, [k.branch(chat, 0)[0]], false);
  assert.deepEqual(ids(chat, 1), ['b', 'd', 'e']);
  assert.deepEqual(ids(other, 0), ['a', 'b', 'c', 'f']);
  k.select(chat, k.branch(chat, 1), false);
  assert.deepEqual(ids(chat, 0), ['c', 'f']);
  k.select(chat, k.branch(chat, 0), true);
  assert.deepEqual(ids(chat, 1), ['a', 'b']);
});
test('sibling replies with the same introduction show the actual difference', () => {
  const intro = 'Here is a suggestion. ' + '🌾'.repeat(110);
  const choices = ['the west trail', 'the north trail'].map((text) => ({
    first: message(intro + text),
  }));
  const [a, b] = k.captions(choices);
  assert.match(a, /west trail/);
  assert.match(b, /north trail/);
  assert(!/\p{Surrogate}/u.test(a + b));
});
test('fork positions follow visible parents through hidden tool nodes', () => {
  const chat = k.normalize({
    current_node: 'c',
    mapping: {
      a: gpt('question'),
      b: gpt('never present', 'a', 'tool'),
      c: gpt('first', 'b', 'assistant'),
      d: gpt('never present', 'a', 'system'),
      e: gpt('second', 'd', 'assistant'),
    },
  });
  const { forks } = k.trace(chat, 0);
  assert.equal(forks.length, 1);
  assert.equal(forks[0].at, 1);
  assert.deepEqual(
    forks[0].choices.map((x) => x.first.text),
    ['first', 'second']
  );
  assert.deepEqual(
    k.branch(chat, forks[0].choices[1].index).map((m) => m.text),
    ['question', 'second']
  );
});
test('fork index remembers nested choices and supports ending on an ancestor', () => {
  const chat = k.normalize({
    current_node: 'a',
    mapping: {
      a: gpt('question'),
      b: gpt('one', 'a'),
      c: gpt('two', 'a'),
      d: gpt('A', 'b'),
      e: gpt('B', 'b'),
    },
  });
  const start = k.trace(chat, 0);
  assert.equal(start.forks[0].pick, null);
  assert.equal(start.forks[0].choices.length, 3);
  const d = chat.leaves.indexOf('d');
  assert.equal(k.trace(chat, d).forks.length, 2);
  k.trace(chat, chat.leaves.indexOf('c'));
  assert.equal(k.trace(chat, 0).forks[0].choices.find((c) => c.id === 'b').index, d);
});
test('flags truncated paths without treating a Claude root marker as a missing message', () => {
  const chat = k.normalize({ mapping: { a: gpt('start'), b: gpt('end', 'missing') } });
  assert.equal(k.trace(chat, 0).missingParent, true);
  assert.equal(k.trace(chat, 1).missingParent, false);
  const claude = k.normalize({
    chat_messages: [
      {
        sender: 'human',
        text: 'hello',
        parent_message_uuid: '00000000-0000-0000-0000-000000000000',
      },
    ],
  });
  assert.equal(k.trace(claude, 0).missingParent, false);
});
test('shows skipped rows and files for mixed standalone and ZIP imports', async () => {
  const stats = {},
    zip = k.pack([
      ['conversations-001.json', '[]'],
      ['conversations-002.json', JSON.stringify([demo[0], {}])],
    ]);
  const data = await k.read([file({}), new File([zip], 'archive.zip')], stats);
  assert.equal(data.length, 1);
  assert.deepEqual(stats, { skippedFiles: 2, skippedRows: 1 });
  await assert.rejects(() => k.read([file(demo), new File(['{'], 'broken.json')]), SyntaxError);
});
test('redaction count matches literal occurrences only in included messages', () => {
  const stats = { replacements: 0 },
    chat = k.normalize(demo[0]);
  const thread = k.branch(chat, 0);
  k.select(chat, [thread[0]], false);
  const result = k.mask(k.selected(chat, thread), 'leading zeros\nJSONL\nJSONL', stats);
  assert.equal(stats.replacements, 1);
  assert.equal(stats.unmatched, 1);
  assert.doesNotMatch(k.split(result, 400).join(''), /leading zeros|JSONL/);
});
test('redaction uses literal phrases before splitting and preserves the source', () => {
  const input = [message('a+b@example.org, foo.bar, foo, aab@example.org, [0] \\ $hi')];
  const result = k.mask(input, 'foo\nfoo.bar\na+b@example.org\n[0]\n\\\n$hi');
  assert.equal(
    result[0].text,
    '[redacted], [redacted], [redacted], aab@example.org, [redacted] [redacted] [redacted]'
  );
  assert(input[0].text.startsWith('a+b'));
});
test('handles a long linear history iteratively', () => {
  const chat = k.normalize({
    chat_messages: Array.from({ length: 20000 }, () => ({ sender: 'human', text: 'test' })),
  });
  assert.equal(k.branch(chat, 0).length, 20000);
});
test('respects exact character limits and preserves Unicode text across long messages', () => {
  for (const budget of [256, 257, 340, 1024, 4000]) {
    const text = '中文🌸\n\nindented\n   ✓ '.repeat(300);
    const pages = k.split([message(text)], budget);
    assert(pages.length > 1);
    for (const p of pages) {
      assert([...p].length <= budget);
      assert(!/\p{Surrogate}/u.test(p));
    }
    const restored = pages
      .map((p) => p.split('\n\n').slice(2).join('\n\n').slice(0, -2).replace(/^    /gm, ''))
      .join('');
    assert.equal(restored, text);
  }
});
test('markdown treats HTML, images and links as literal message text', () => {
  const body = '<img src=x onerror=alert(1)>\n![bad](https://example.com)\n## heading';
  const pages = k.split([message(body), message('reply', 'assistant')], 4000);
  assert.equal(pages.length, 1);
  assert.match(pages[0], /\n    <img.*\n    !\[bad\].*\n    ## heading/);
  assert.match(pages[0], /## 2 · Assistant/);
  assert.deepEqual(k.split([], 256), []);
  assert.throws(() => k.split([], 254), /budget/);
});
test('branch position follows Unicode, redaction and part breaks', () => {
  const target = { id: 'target' };
  const rows = k.mask(
    [
      { ...message('shared 隐私🙂 '.repeat(80)), id: 'prefix' },
      { ...message('new answer', 'assistant'), id: target.id },
      { ...message('after'), id: 'tail' },
    ],
    '隐私'
  );
  for (const zh of [false, true]) {
    for (const limit of [256, 4000]) {
      const pages = k.split(rows, limit, zh, target);
      assert.deepEqual(pages, k.split(rows, limit, zh));
      assert.equal(target.part > 0, limit === 256);
      assert(pages[target.part].includes('new answer'));
      assert(pages[target.part].slice(target.offset).startsWith('## 2 · '));
      assert(!pages.join('').includes('隐私'));
    }
  }
});
test('long messages break at nearby word boundaries without losing spaces', () => {
  const text = 'shoreline '.repeat(150);
  const chunks = k.split([message(text)], 256).map((p) => p.split('\n\n')[2].slice(4));
  assert(chunks.length > 1);
  assert(chunks.every((chunk) => /^(shoreline )+$/.test(chunk)));
  assert.equal(chunks.join(''), text);
});
test('reads multiple conversations and ignores unrelated ZIP entries', async () => {
  const zip = k.pack([
    ['profile.json', 'invalid'],
    ['cache/conversations-000.json', JSON.stringify(demo[0])],
    ['conversations-001.json', JSON.stringify(demo.slice(1))],
  ]);
  const result = await k.read([new File([zip], 'export.ZIP')]);
  assert.equal(result.length, 3);
  assert.equal((await k.read([file(demo[0]), file({ conversations: demo.slice(1) })])).length, 3);
  await assert.rejects(() => k.read([file({})]), /missing/);
});
test('reads raw DEFLATE and rejects damaged or oversized ZIP members', async () => {
  const name = 'conversations.json',
    plain = JSON.stringify(demo);
  const stored = Buffer.from(await k.pack([[name, plain]]).arrayBuffer());
  const payload = deflateRawSync(plain),
    header = stored.subarray(0, 30 + name.length);
  const cd = stored.subarray(stored.readUInt32LE(stored.length - 6));
  header.writeUInt16LE(8, 8);
  header.writeUInt32LE(payload.length, 18);
  cd.writeUInt16LE(8, 10);
  cd.writeUInt32LE(payload.length, 20);
  cd.writeUInt32LE(header.length + payload.length, cd.length - 6);
  const read = () => k.read([new File([header, payload, cd], 'archive.zip')]);
  assert.equal((await read()).length, 3);
  cd.writeUInt32LE(0, 16);
  await assert.rejects(read, /zip/);
  cd.writeUInt32LE(0xffffffff, 24);
  await assert.rejects(read, /limit/);
});
test('the bundled page has no remote scripts, network APIs or HTML injection sinks', () => {
  assert(html.includes("connect-src 'none'"));
  assert(
    !/innerHTML|outerHTML|insertAdjacentHTML|document\.write|fetch\(|XMLHttpRequest|WebSocket|<script[^>]*\bsrc=/i.test(
      html
    )
  );
});

test('overlapping phrases hide the entire span, including repeats and shared prefixes', () => {
  for (const [text, phrases, expected, regions] of [
    ['Call 123-456-7890.', '123-456\n456-7890', 'Call [redacted].', 1],
    ['home 123-456-7890', '456-7890\n123-456', 'home [redacted]', 1],
    ['aaaa', 'aaa', '[redacted]', 1],
    ['abcde', 'abc\nbc\ncde', '[redacted]', 1],
    ['A😊BC', 'A😊\n😊B', '[redacted]C', 1],
    ['A.B.C', 'A.\n.B.\n.C', '[redacted]', 1],
    ['[one][two]', '[one]\n[two]', '[redacted][redacted]', 2],
    ['ticket 1234', '12\n1234', 'ticket [redacted]', 1],
  ]) {
    const stats = { replacements: 0 };
    const input = [message(text)];
    assert.equal(k.mask(input, phrases, stats)[0].text, expected);
    assert.equal(input[0].text, text);
    assert.deepEqual(stats, { replacements: regions, unmatched: 0 });
  }
});

test('a long list of phrases blocks export instead of silently dropping entries', () => {
  assert.throws(() => k.mask([message('private')], 'a'.repeat(1800) + '\nprivate'), /tooManyTerms/);
  assert.equal(k.mask([message('😊'.repeat(1800))], '😊'.repeat(1800))[0].text, '[redacted]');
});

test('search shows visible context at the hit, including off-path replies', () => {
  const chat = k.normalize(demo[0]);
  assert.match(k.excerpt(chat, 'WAREHOUSE'), /warehouse/i);
  assert.equal(k.excerpt(chat, 'mars'), null);
  assert.equal(k.excerpt(chat, chat.title), '');
  const long = k.normalize({
    mapping: { a: gpt('😊'.repeat(150) + ' target ' + '😊'.repeat(150)) },
  });
  const text = k.excerpt(long, 'TARGET');
  assert.match(text, /^….*target.*…$/);
  assert.equal(text.isWellFormed(), true);
});

test('reading copy includes only redacted text on the chosen branch, never its original title or IDs', () => {
  const chat = k.normalize({
    title: 'Do not share this account',
    current_node: 'yes',
    mapping: {
      id77: gpt('Ask alice+dev@example.org for the invoice'),
      private: gpt('secret note', 'id77'),
      yes: gpt('Only this answer', 'private', 'assistant'),
      no: gpt('Discarded alternate answer', 'private', 'assistant'),
    },
  });
  const rows = k.branch(chat, 0);
  k.select(chat, [rows[1]], false);
  const stats = { replacements: 0 };
  const clean = k.mask(k.selected(chat, rows), 'Ask alice', stats, true);
  assert.equal(stats.emails, 1);
  assert.equal(stats.replacements, 1);
  assert.equal(
    k.plain(clean, false),
    'You\n[redacted] for the invoice\n\nAssistant\nOnly this answer'
  );
  const result = k.documentText(clean, true, '');
  assert.match(result, /lang="zh-CN"/);
  assert.match(result, /Only this answer/);
  assert.doesNotMatch(result, /alice|invoice@|example.org|Do not share|id77|Discarded|secret note/);
  assert.equal(rows[0].text, 'Ask alice+dev@example.org for the invoice');
});
test('reading file never activates HTML, images, links or markdown code', () => {
  const injected = '<img src=x onerror=alert(1)></div><script>bad</script>';
  const result = k.documentText(
    [
      message('## How to use this\n\n**name** and `value`\n\n' + injected),
      message(
        '```html\n' +
          injected +
          '\n```\n\n|Column|Value|\n|---|---|\n|key|value|\n\n![x](https://example.org)'
      ),
    ],
    false,
    ''
  );
  assert.ok(result.includes("default-src 'none'"));
  assert.doesNotMatch(result, /<(?:script|a|iframe|img|input|link)\b/i);
  assert.ok(result.includes('&lt;img src=x'));
  assert.ok(result.includes('<pre><code>&lt;img src=x'));
  assert.ok(result.includes('<strong>name</strong> and <code>value</code>'));
  assert.ok(result.includes('<table>'));
  assert.throws(() => k.documentText([], false, ''), /empty/);
});
test('ordinary email matches merge with literal phrases in either order', () => {
  for (const term of [
    'example.org is',
    'x sam',
    'sam@ex',
    'sam@example.org',
    'x sam@example.org is',
  ]) {
    const stats = { replacements: 0 };
    const result = k.mask([message('x sam@example.org is')], term, stats, true)[0];
    assert.doesNotMatch(result.text, /sam|@|example|\.org/);
    assert.equal(stats.emails, 1);
    assert.equal(stats.unmatched, 0);
    assert.equal(stats.replacements, 1);
  }
  const row = message('姓名 A.User+qa@test.example.org，B@example.com.  不含邮箱 @tag');
  const stats = { replacements: 0 };
  assert.equal(
    k.mask([row], '', stats, true)[0].text,
    '姓名 [redacted]，[redacted].  不含邮箱 @tag'
  );
  assert.equal(stats.emails, 2);
  assert.equal(k.mask([row], '', stats)[0].text, row.text);
});
test('the photo sample exercises one address in two turns and no address in the alternative', () => {
  for (const zh of [false, true]) {
    const chat = k.normalize(k.sampleFiles('photos', zh)[0]);
    const stats = { replacements: 0, emails: 0 };
    const masked = k.mask(k.branch(chat, 0), '', stats, true);
    assert.equal(stats.emails, 2);
    assert.doesNotMatch(k.transcript(masked, zh), /@example/);
    assert.doesNotMatch(k.plain(k.branch(chat, 1), zh), /@example/);
  }
});
test('redacting formatted addresses preserves both sides of the markup and table cells', () => {
  const row = message(
    [
      '联系 **ops+march@example.org**，备用 `a@archive.test`。',
      'Name|Email|Backup',
      '---|---|---',
      'Sam|sam@example.org|guide@example.org',
      '|Lea|**lea@site.org**|`lea.other@example.net`|',
    ].join('\n')
  );
  const stats = { replacements: 0 };
  const [safe] = k.mask([row], '', stats, true);
  assert.equal(stats.emails, 6);
  assert.equal(stats.replacements, 6);
  assert.equal(
    safe.text,
    [
      '联系 **[redacted]**，备用 `[redacted]`。',
      'Name|Email|Backup',
      '---|---|---',
      'Sam|[redacted]|[redacted]',
      '|Lea|**[redacted]**|`[redacted]`|',
    ].join('\n')
  );
  const rendered = k.transcript([safe]);
  assert.doesNotMatch(rendered, /@|ops\+march/);
  assert.match(rendered, /<td>Sam<\/td>/);
  assert.match(rendered, /<code>\[redacted\]<\/code>/);
  assert.equal(rendered.split('<td>').length - 1, 6);
  const [plain] = k.mask([message('Write to sales|archive@example.com')], '', {}, true);
  assert.equal(plain.text, 'Write to [redacted]');
});
