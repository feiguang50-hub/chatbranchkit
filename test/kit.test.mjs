import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';

// Exercise the bundled implementation rather than maintaining a second copy.
const html = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const core = html.match(/<script id="core">([\s\S]+?)<\/script>/)[1];
const k = Function(core + '\nreturn Kit;')();
const demo = JSON.parse(html.match(/id="samples">(.+?)<\/script>/)[1]);
const file = (obj,name='conversations.json') => new File([JSON.stringify(obj)],name);
const message = (text,role='user') => ({text,role});
const gpt = (text,parent=null,role='user') =>
  ({parent,message:{author:{role},content:{content_type:'text',parts:[text]}}});

test('ChatGPT keeps active ancestry separate from regenerated alternatives',()=>{
  const chat=k.normalize(demo[0]);
  assert.deepEqual(k.branch(chat,0).map(m=>m.id),['a','b','c']);
  assert.deepEqual(k.branch(chat,1).map(m=>m.id),['a','b','d','e']);
  assert(k.matches(chat,'  FLASHcards '));
  assert(!k.matches(chat,'mars'));
});
test('hidden, system and tool messages never appear in the transcript',()=>{
  const hidden=gpt('private','a');
  hidden.message.metadata={is_visually_hidden_from_conversation:true};
  const chat=k.normalize({mapping:{a:gpt('internal',null,'system'),h:hidden,t:gpt('tool result','h','tool'),b:gpt('public','t')}});
  assert.deepEqual(k.branch(chat,0).map(m=>m.text),['public']);
  assert(!k.matches(chat,'private'));
});
test('Claude uses visible blocks, omits tools, isolates retries and handles linear history',()=>{
  const chat=k.normalize({current_leaf_message_uuid:'b',chat_messages:[
    {uuid:'a',parent_message_uuid:'0000',sender:'human',text:'start'},
    {uuid:'b',parent_message_uuid:'a',sender:'assistant',text:'duplicate',
      content:[{type:'text',text:'chosen'},{type:'thinking',text:'private'},{type:'tool_result',text:'secret'}]},
    {uuid:'c',parent_message_uuid:'a',sender:'assistant',text:'fallback'}
  ]});
  assert.deepEqual(k.branch(chat,0).map(m=>m.text),['start','chosen']);
  assert.deepEqual(k.branch(chat,1).map(m=>m.text),['start','fallback']);
  assert.equal(k.branch(k.normalize(demo[2]),0).length,2);
});
test('detects cyclic ancestry',()=>{
  assert.throws(()=>k.normalize({mapping:{a:gpt('A','b'),b:gpt('B','a')}}),/cycle/);
});
test('search can find a sibling branch without mixing its messages',()=>{
  const c=k.normalize(demo[0]);
  assert.equal(k.matchingPath(c,'FLASHCARDS'),1);
  assert.equal(k.matchingPath(c,'sketch'),0);
});
test('redaction uses literal phrases before splitting and preserves the source',()=>{
  const input=[message('a+b@example.org, foo.bar, foo, aab@example.org, [0] \\ $hi')];
  const result=k.mask(input,'foo\nfoo.bar\na+b@example.org\n[0]\n\\\n$hi');
  assert.equal(result[0].text,'[redacted], [redacted], [redacted], aab@example.org, [redacted] [redacted] [redacted]');
  assert(input[0].text.startsWith('a+b'));
});
test('handles a long linear history iteratively',()=>{
  const chat=k.normalize({chat_messages:Array.from({length:20000},()=>({sender:'human',text:'test'}))});
  assert.equal(k.branch(chat,0).length,20000);
});
test('respects exact character limits and preserves Unicode text across long messages',()=>{
  for (const budget of [256,257,340,1024,4000]){
    const text='中文🌸\n\nindented\n   ✓ '.repeat(300);
    const pages=k.split([message(text)],budget);
    assert(pages.length>1);
    for(const p of pages){
      assert([...p].length<=budget);
      assert(!/\p{Surrogate}/u.test(p));
    }
    const restored=pages.map(p=>p.split('\n\n').slice(2).join('\n\n').slice(0,-2).replace(/^    /gm,'')).join('');
    assert.equal(restored,text);
  }
});
test('markdown treats HTML, images and links as literal message text',()=>{
  const body='<img src=x onerror=alert(1)>\n![bad](https://example.com)\n## heading';
  const pages=k.split([message(body),message('reply','assistant')],4000);
  assert.equal(pages.length,1);
  assert.match(pages[0],/\n    <img.*\n    !\[bad\].*\n    ## heading/);
  assert.match(pages[0],/## 2 · Assistant/);
  assert.deepEqual(k.split([],256),[]);
  assert.throws(()=>k.split([],254),/budget/);
});
test('reads multiple conversations and ignores unrelated ZIP entries',async()=>{
  const zip=k.pack([['profile.json','invalid'],['cache/conversations-000.json',JSON.stringify(demo[0])],['conversations-001.json',JSON.stringify(demo.slice(1))]]);
  const result=await k.read([new File([zip],'export.ZIP')]);
  assert.equal(result.length,3);
  assert.equal((await k.read([file(demo[0]),file({conversations:demo.slice(1)})])).length,3);
  await assert.rejects(()=>k.read([file({})]),/missing/);
});
test('reads raw DEFLATE and rejects damaged or oversized ZIP members',async()=>{
  const name='conversations.json',plain=JSON.stringify(demo);
  const stored=Buffer.from(await k.pack([[name,plain]]).arrayBuffer());
  const payload=deflateRawSync(plain),header=stored.subarray(0,30+name.length);
  const cd=stored.subarray(stored.readUInt32LE(stored.length-6));
  header.writeUInt16LE(8,8);header.writeUInt32LE(payload.length,18);
  cd.writeUInt16LE(8,10);cd.writeUInt32LE(payload.length,20);
  cd.writeUInt32LE(header.length+payload.length,cd.length-6);
  const read=()=>k.read([new File([header,payload,cd],'archive.zip')]);
  assert.equal((await read()).length,3);
  cd.writeUInt32LE(0,16);await assert.rejects(read,/zip/);
  cd.writeUInt32LE(0xffffffff,24);await assert.rejects(read,/limit/);
});
test('the bundled page has no remote scripts, network APIs or HTML injection sinks',()=>{
  assert(html.includes("connect-src 'none'"));
  assert(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|fetch\(|XMLHttpRequest|WebSocket|<script[^>]*\bsrc=/i.test(html));
});
