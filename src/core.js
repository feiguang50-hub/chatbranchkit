
      'use strict';
      // Portable logic. The tests run this exact script in Node.
      const Kit = (() => {
        const str = (x) => (typeof x === 'string' ? x : '');
        const size = (s) => {
          let n = 0;
          for (const c of s) n++;
          return n;
        };
        function normalize(o) {
          if (!o || typeof o !== 'object') return;
          const claude = Array.isArray(o.chat_messages);
          if (!claude && (!o.mapping || typeof o.mapping !== 'object')) return;
          const nodes = new Map(),
            parents = new Set();
          const rows = claude
            ? o.chat_messages.map((m, i) => [str(m?.uuid) || 'row' + i, m])
            : Object.entries(o.mapping);
          const linear = claude && !rows.some(([, m]) => m?.parent_message_uuid);
          let prior = '',
            omitted = 0;
          for (const [id, row] of rows) {
            if (!row || typeof row !== 'object') continue;
            if (nodes.has(id)) throw Error('duplicate');
            const m = claude ? row : row.message;
            const parentId = linear ? prior : str(claude ? row.parent_message_uuid : row.parent);
            const parent =
              claude && parentId === '00000000-0000-0000-0000-000000000000' ? '' : parentId;
            const raw = claude ? m.sender : m?.author?.role;
            const role = raw === 'human' ? 'user' : raw;
            let text = '';
            if (
              m &&
              (role === 'user' || role === 'assistant') &&
              !m.metadata?.is_visually_hidden_from_conversation &&
              !m.hidden_in_chat
            ) {
              if (claude) {
                const blocks = Array.isArray(m.content) ? m.content : [];
                text = blocks
                  .filter((b) => b?.type === 'text' && !b.hidden_in_chat)
                  .map((b) => str(b.text))
                  .join('\n');
                if (!blocks.length) text = str(m.text) || str(m.content);
                if (
                  m.attachments?.length ||
                  m.files?.length ||
                  blocks.some((b) => b?.type !== 'text')
                )
                  omitted++;
              } else if (!m.recipient || m.recipient === 'all') {
                const c = m.content;
                if (!c?.content_type || ['text', 'multimodal_text'].includes(c.content_type)) {
                  const parts = Array.isArray(c?.parts) ? c.parts : [];
                  text = parts.map(str).filter(Boolean).join('\n') || str(c?.text) || str(c);
                  if (parts.some((v) => typeof v !== 'string') || m.metadata?.attachments?.length)
                    omitted++;
                } else omitted++;
              }
            }
            if (!text.trim()) text = '';
            nodes.set(id, { id, parent, role, text: text.replace(/\r\n?/g, '\n') });
            if (parent) parents.add(parent);
            prior = id;
          }
          const leaves = [...nodes.keys()].filter((id) => !parents.has(id)).reverse();
          if (!leaves.length && nodes.size) throw Error('cycle');
          const active = str(o.current_node) || str(o.current_leaf_message_uuid);
          if (nodes.has(active)) {
            const old = leaves.indexOf(active);
            if (old >= 0) leaves.splice(old, 1);
            leaves.unshift(active);
          }
          const stamp = o.update_time ?? o.updated_at ?? o.create_time ?? o.created_at;
          const date = new Date(typeof stamp === 'number' ? stamp * 1000 : str(stamp));
          return {
            title: str(o.title) || str(o.name) || '—',
            source: claude ? 'Claude' : 'ChatGPT',
            nodes,
            leaves,
            excluded: new Set(),
            lastPath: 0,
            active,
            omitted,
            date: Number.isFinite(+date) ? date.toISOString().slice(0, 10) : '',
          };
        }
        // Build the branch index lazily, only for the conversation being read.
        // Walk each edge once. Hidden/tool nodes can connect visible messages,
        // but only visible messages are ever used in the reply picker.
        function forkIndex(chat) {
          const groups = new Map(),
            seen = new Set();
          function add(parent, choice) {
            if (!groups.has(parent)) groups.set(parent, []);
            groups.get(parent).push(choice);
          }
          for (const [index, id] of chat.leaves.entries()) {
            let node = chat.nodes.get(id),
              first = null;
            if (id === chat.active) add(id, { id: null, index, first: null });
            while (node && !seen.has(node.id)) {
              seen.add(node.id);
              if (node.text) first = node;
              const parent = chat.nodes.get(node.parent);
              add(parent?.id ?? null, { id: node.id, index, first });
              node = parent;
            }
          }
          for (const [id, choices] of groups) if (choices.length < 2) groups.delete(id);
          return groups;
        }
        function trace(chat, index) {
          let node = chat?.nodes.get(chat.leaves[index]);
          const seen = new Set(),
            chain = [];
          while (node) {
            if (seen.has(node.id)) throw Error('cycle');
            seen.add(node.id);
            chain.push(node);
            if (!node.parent) break;
            node = chat.nodes.get(node.parent);
          }
          const missingParent = chain.length > 0 && !node;
          chain.reverse();
          const messages = [],
            forks = [];
          if (chat?.leaves.length > 1) chat.forkIndex ??= forkIndex(chat);
          let parent = null;
          for (let pos = 0; pos <= chain.length; pos++) {
            const current = chain[pos];
            const choices = chat?.forkIndex?.get(parent);
            if (choices) {
              const pick = current?.id ?? null;
              // Returning to a previously visited fork restores the last sub-branch.
              const selected = choices.find((choice) => choice.id === pick);
              if (selected) selected.index = index;
              forks.push({ at: messages.length, pick, choices });
            }
            if (!current) break;
            if (current.text) messages.push(current);
            parent = current.id;
          }
          return { messages, missingParent, forks };
        }
        function branch(chat, index) {
          return trace(chat, index).messages;
        }
        // Regenerated answers often share a first sentence. Show a few words
        // around the first difference, rather than two indistinguishable labels.
        function captions(choices) {
          const full = choices.map((c) => (c.first?.text || '').trim().replace(/\s+/g, ' '));
          const headings = choices.map((c) =>
            (c.first?.text || '').match(/^ {0,3}#{1,6}\s+([^\n]{1,100})(?:\n|$)/)?.[1]?.trim()
          );
          const groups = new Map();
          const short = full.map((text, i) => {
            const sentence = text.match(/^.{1,110}?[。！？]|^.{1,110}?[.!?](?=\s|$)/u);
            const lead =
              headings[i] || sentence?.[0] || Array.from(text.slice(0, 256)).slice(0, 110).join('');
            if (!groups.has(lead)) groups.set(lead, []);
            groups.get(lead).push(i);
            return lead + (lead.length < text.length && !headings[i] && !sentence ? '…' : '');
          });
          for (const indexes of groups.values()) {
            if (indexes.length < 2) continue;
            const prefix = full[indexes[0]];
            let end = prefix.length;
            for (const i of indexes.slice(1)) {
              let pos = 0;
              while (pos < end && prefix[pos] === full[i][pos]) pos++;
              end = pos;
            }
            let start = end > 55 ? end - 22 : 0;
            if (start > 0 && /[\uDC00-\uDFFF]/.test(prefix[start])) start--;
            const seen = new Set();
            for (const i of indexes) {
              const excerpt = Array.from(full[i].slice(start, start + 220))
                .slice(0, 110)
                .join('');
              const label =
                (start ? '…' : '') + excerpt + (start + excerpt.length < full[i].length ? '…' : '');
              short[i] = seen.has(label) ? i + 1 + ' · ' + label : label;
              seen.add(label);
            }
          }
          return short;
        }
        // IDs are only unique inside a conversation. Shared nodes keep their
        // exclusions across paths. Select-all only affects the current path.
        function select(chat, messages, include) {
          for (const { id } of messages) {
            if (include) chat.excluded.delete(id);
            else chat.excluded.add(id);
          }
        }
        function selected(chat, messages) {
          return messages.filter((m) => !chat.excluded.has(m.id));
        }
        function parse(json, stats) {
          const raw = JSON.parse(json.replace(/^\uFEFF/, ''));
          const rows = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.conversations)
              ? raw.conversations
              : [raw];
          const chats = rows.map(normalize).filter((c) => c?.leaves.length);
          if (stats) stats.skippedRows += rows.length - chats.length;
          return chats;
        }
        function excerpt(chat, query) {
          const q = query.trim().toLowerCase();
          if (!q || chat.title.toLowerCase().includes(q)) return '';
          for (const m of chat.nodes.values()) {
            const pos = m.text.toLowerCase().indexOf(q);
            if (pos < 0) continue;
            let start = Math.max(0, pos - 14);
            // Avoid starting an English snippet in the middle of a word.
            if (start > 0) {
              const lead = m.text.slice(start, pos);
              const sentence = lead.match(/^.*[.!?。！？\n]\s*/u);
              const word = /^[-'a-z0-9]+\s+/i.exec(lead);
              start += sentence?.[0].length || word?.[0].length || 0;
            }
            let end = Math.min(m.text.length, pos + Math.min(q.length, 500) + 60);
            if (start > 0 && /[\uDC00-\uDFFF]/.test(m.text[start] || '')) start--;
            if (/[\uDC00-\uDFFF]/.test(m.text[end] || '')) end++;
            return (
              (start > 0 ? '…' : '') +
              m.text.slice(start, end).trim() +
              (end < m.text.length ? '…' : '')
            );
          }
          return null;
        }
        function matches(chat, query) {
          return excerpt(chat, query) !== null;
        }
        // Search all paths without materializing every root-to-leaf transcript.
        function matchingPath(chat, query) {
          const q = query.trim().toLowerCase();
          if (!q || chat.title.toLowerCase().includes(q)) return 0;
          const visited = new Set();
          for (const [index, id] of chat.leaves.entries()) {
            let m = chat.nodes.get(id);
            while (m && !visited.has(m.id)) {
              if (m.text.toLowerCase().includes(q)) return index;
              visited.add(m.id);
              m = chat.nodes.get(m.parent);
            }
          }
          return 0;
        }
        const divider = /^ {0,3}\|?(?:[ \t]*:?-{3,}:?[ \t]*\|)+[ \t]*:?-{3,}:?[ \t]*\|?[ \t]*$/;
        // Detect ordinary email addresses locally. Never send the matching text to a service.
        function addresses(text) {
          if (!text.includes('@')) return [];
          // Treat table separators as boundaries just for detection. Keep offsets
          // unchanged so that typed phrases and address matches still overlap.
          if (text.includes('|')) {
            const lines = text.split('\n');
            for (let i = 1; i < lines.length; i++) {
              if (!lines[i - 1].includes('|') || !divider.test(lines[i].trimEnd())) continue;
              let row = i - 1;
              while (row < lines.length && lines[row].includes('|')) {
                lines[row] = lines[row].replaceAll('|', ' ');
                row++;
              }
              i = row;
            }
            text = lines.join('\n').replace(/(@[a-z0-9.-]+)\|/gi, '$1 ');
          }
          const mail =
            /(?<![a-z0-9.!#$%&'*+/=?^_`{|}~-])[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})*\.[a-z]{2,63}(?![a-z0-9-])/gi;
          const matches = [];
          for (const hit of text.matchAll(mail)) {
            const end = hit.index + hit[0].length;
            let start = hit.index;
            // Backticks and asterisks can occur in email addresses as well as
            // Markdown. Only preserve a delimiter if it also closes the address.
            for (const marker of ['***', '**', '*', '``', '`', '__', '_', '~~']) {
              if (
                hit[0].startsWith(marker) &&
                text.startsWith(marker, end) &&
                hit[0][marker.length] !== '@'
              ) {
                start += marker.length;
                break;
              }
            }
            matches.push({ index: start, length: end - start });
          }
          return matches;
        }
        function mask(messages, terms, stats, hideEmails = false) {
          // Reject overlong input in full. Silently dropping the last lines can leak data.
          if (terms.length > 1800 && size(terms) > 1800) throw Error('tooManyTerms');
          const words = [
            ...new Set(
              terms
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean)
            ),
          ];
          if (!words.length && !hideEmails && !stats) return messages;
          const escaped = words
            .sort((a, b) => b.length - a.length)
            .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          const pattern = words.length ? new RegExp('(?=(' + escaped.join('|') + '))', 'gu') : null;
          const unseen = new Set(words);
          let emails = 0;
          const result = messages.map((m) => {
            const source = m.text;
            let text = '',
              end = 0;
            const found = addresses(source);
            emails += found.length;
            // Merge the two ordered streams. Masking either one first could leave a
            // partial name or address visible when the ranges overlap.
            function cover(index, length) {
              if (index >= end) {
                text += source.slice(end, index) + '[redacted]';
                if (stats) stats.replacements++;
              }
              end = Math.max(end, index + length);
            }
            let pos = 0;
            function coverMailBefore(limit) {
              if (!hideEmails) return;
              while (pos < found.length && found[pos].index <= limit) {
                const hit = found[pos++];
                cover(hit.index, hit.length);
              }
            }
            if (pattern)
              for (const hit of source.matchAll(pattern)) {
                const value = hit[1];
                if (stats && unseen.has(value))
                  for (const word of unseen) if (value.startsWith(word)) unseen.delete(word);
                coverMailBefore(hit.index);
                cover(hit.index, value.length);
              }
            coverMailBefore(Infinity);
            return end ? { ...m, text: text + source.slice(end) } : m;
          });
          if (stats) {
            stats.unmatched = unseen.size;
            if (emails || 'emails' in stats) stats.emails = emails;
          }
          return result;
        }
        // Article nodes have a fixed vocabulary. Text from a chat never supplies
        // a tag, attribute, URL or executable content, even if it resembles HTML.
        function tag(name, children, attrs = {}) {
          return { name, children, attrs };
        }
        function inline(text) {
          const parts = [];
          let start = 0;
          for (const hit of text.matchAll(/`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[redacted\]/g)) {
            if (hit.index > start) parts.push(text.slice(start, hit.index));
            if (hit[1]) parts.push(tag('code', [hit[1]]));
            else if (hit[2]) parts.push(tag('strong', [hit[2]]));
            else parts.push(tag('span', [hit[0]], { class: 'withheld' }));
            start = hit.index + hit[0].length;
          }
          if (start < text.length) parts.push(text.slice(start));
          return parts;
        }
        function blocks(text) {
          const lines = text.replace(/\r\n?/g, '\n').split('\n');
          const out = [];
          let i = 0;
          const code = (rows) => tag('pre', [tag('code', [rows.join('\n')])]);
          const fenceStart = /^ {0,3}(`{3,}|~{3,})[ \t]*[\w+#.-]*[ \t]*$/;
          const cells = (row) =>
            row
              .trim()
              .replace(/^\||\|$/g, '')
              .split('|')
              .map((s) => s.trim());
          const tableRow = (row, name) =>
            tag(
              'tr',
              cells(row).map((v) => tag(name, inline(v)))
            );
          while (i < lines.length) {
            const line = lines[i++];
            if (!line.trim()) continue;
            const fence = fenceStart.exec(line);
            if (fence) {
              const row = [];
              while (i < lines.length) {
                const next = lines[i++],
                  trimmed = next.trim();
                if (trimmed.startsWith(fence[1]) && /^(?:`+|~+)$/.test(trimmed)) break;
                row.push(next);
              }
              out.push(code(row));
            } else if (line.startsWith('    ')) {
              const row = [line.slice(4)];
              while (i < lines.length && lines[i].startsWith('    ')) row.push(lines[i++].slice(4));
              out.push(code(row));
            } else if (/^ {0,3}#{1,6}\s+/.test(line)) {
              out.push(tag('h3', inline(line.replace(/^ {0,3}#{1,6}\s+/, ''))));
            } else if (line.includes('|') && i < lines.length && divider.test(lines[i])) {
              const rows = [];
              i++;
              while (i < lines.length && lines[i].includes('|'))
                rows.push(tableRow(lines[i++], 'td'));
              out.push(
                tag(
                  'div',
                  [tag('table', [tag('thead', [tableRow(line, 'th')]), tag('tbody', rows)])],
                  { class: 'table-wrap' }
                )
              );
            } else {
              const rows = [line];
              while (
                i < lines.length &&
                lines[i].trim() &&
                !lines[i].startsWith('    ') &&
                !fenceStart.test(lines[i]) &&
                !/^ {0,3}#{1,6}\s+/.test(lines[i]) &&
                !(lines[i].includes('|') && divider.test(lines[i + 1] || ''))
              )
                rows.push(lines[i++]);
              out.push(tag('p', inline(rows.join('\n'))));
            }
          }
          return out;
        }
        function speaker(m, zh) {
          return m.role === 'user' ? (zh ? '我' : 'You') : zh ? '助手' : 'Assistant';
        }
        function plain(messages, zh) {
          return messages.map((m) => speaker(m, zh) + '\n' + m.text).join('\n\n');
        }
        function section(m, i, zh) {
          return tag('section', [
            tag('h2', [tag('span', [String(i + 1).padStart(2, '0')]), speaker(m, zh)]),
            tag('div', blocks(m.text), { dir: 'auto' }),
          ]);
        }
        function serialize(node) {
          if (typeof node === 'string')
            return node.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const attrs = Object.entries(node.attrs)
            .map(([k, v]) => ' ' + k + '="' + v + '"')
            .join('');
          return (
            '<' +
            node.name +
            attrs +
            '>' +
            node.children.map(serialize).join('') +
            '</' +
            node.name +
            '>'
          );
        }
        function transcript(messages, zh = false) {
          return messages.map((m, i) => serialize(section(m, i, zh))).join('\n');
        }
        function documentText(messages, zh, style) {
          if (!messages.length) throw Error('empty');
          const title = zh ? '对话摘录' : 'Conversation';
          return (
            '<!doctype html>\n<html lang="' +
            (zh ? 'zh-CN' : 'en') +
            '"><head><meta charset="utf-8">\n' +
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">\n" +
            '<meta name="viewport" content="width=device-width, initial-scale=1">' +
            '<meta name="format-detection" content="telephone=no,email=no,address=no">' +
            '<meta name="referrer" content="no-referrer"><title>' +
            title +
            '</title>\n' +
            '<style>body{margin:0;background:#fff;color:#20211f} @media (prefers-color-scheme:dark){body{background:#191919;color:#f3f3f3}}' +
            style +
            '</style></head>\n<body><main class="reading" aria-label="' +
            title +
            '">' +
            transcript(messages, zh) +
            '</main></body></html>\n'
          );
        }
        // A character means one Unicode code point. All headings, whitespace and
        // indentation count. Lines are literal Markdown code so links stay inert.
        function split(messages, budget, zh = false, focus = null) {
          if (!Number.isInteger(budget) || budget < 256 || budget > 1000000)
            throw RangeError('budget');
          const pages = [];
          let buf = '',
            left = 0;
          function start() {
            if (buf) pages.push(buf);
            if (pages.length >= 10000) throw Error('limit');
            buf = (zh ? '# 对话记录 · ' : '# Transcript · ') + (pages.length + 1) + '\n\n';
            left = budget - size(buf);
          }
          for (const [i, m] of messages.entries()) {
            const role = m.role === 'user' ? (zh ? '我' : 'User') : zh ? '助手' : 'Assistant';
            const title = '## ' + (i + 1) + ' · ' + role;
            const text = m.text.replace(/\r\n?/g, '\n');
            const length =
              size(text) + 4 * (1 + (text.match(/\n/g) || []).length) + 2 + size(title) + 2;
            if (!buf || length > left) start();
            // Record a position in the final, redacted output. A long shared
            // history can push the first line of a new branch several parts in.
            if (focus && m.id === focus.id) {
              focus.part = pages.length;
              focus.offset = buf.length;
            }
            let head = title + '\n\n    ';
            buf += head;
            left -= size(head);
            let lineEnd = 0,
              wordEnd = 0;
            for (const c of text) {
              const add = c === '\n' ? '\n    ' : c,
                cost = c === '\n' ? 5 : 1;
              if (left < cost + 2) {
                // Keep whole lines or words when there is a nearby boundary.
                // Track string offsets separately from the Unicode character budget.
                const cut = lineEnd || wordEnd || buf.length,
                  tail = buf.slice(cut);
                buf = buf.slice(0, cut);
                buf += '\n\n';
                start();
                head = title + (zh ? '（续）' : ' (continued)') + '\n\n    ' + tail;
                buf += head;
                left -= size(head);
                lineEnd = wordEnd = 0;
              }
              buf += add;
              left -= cost;
              if (left <= budget * 0.18) {
                if (c === '\n') lineEnd = buf.length;
                else if (/\s|[。！？；，、]/u.test(c)) wordEnd = buf.length;
              }
            }
            buf += '\n\n';
            left -= 2;
          }
          if (buf) pages.push(buf);
          return pages;
        }
        const crcTable = Uint32Array.from({ length: 256 }, (_, x) => {
          for (let j = 0; j < 8; j++) x = (x >>> 1) ^ (x & 1 ? 0xedb88320 : 0);
          return x;
        });
        function crc(bytes) {
          let n = -1;
          for (const b of bytes) n = (n >>> 8) ^ crcTable[(n ^ b) & 255];
          return (n ^ -1) >>> 0;
        }
        // Stored ZIP writer. Output names are generated, never taken from chat titles.
        function pack(files) {
          const chunks = [],
            directory = [],
            enc = new TextEncoder();
          let offset = 0,
            ds = 0;
          for (const [name, text] of files) {
            const data = enc.encode(text),
              n = enc.encode(name);
            const local = new Uint8Array(30 + n.length),
              h = new DataView(local.buffer);
            h.setUint32(0, 0x04034b50, true);
            h.setUint16(4, 20, true);
            h.setUint16(6, 2048, true);
            h.setUint16(12, 33, true);
            h.setUint32(14, crc(data), true);
            h.setUint32(18, data.length, true);
            h.setUint32(22, data.length, true);
            h.setUint16(26, n.length, true);
            local.set(n, 30);
            const central = new Uint8Array(46 + n.length),
              d = new DataView(central.buffer);
            d.setUint32(0, 0x02014b50, true);
            d.setUint16(4, 20, true);
            central.set(local.subarray(4, 30), 6);
            d.setUint32(42, offset, true);
            central.set(n, 46);
            chunks.push(local, data);
            directory.push(central);
            offset += local.length + data.length;
            ds += central.length;
          }
          const end = new DataView(new ArrayBuffer(22));
          end.setUint32(0, 0x06054b50, true);
          end.setUint16(8, files.length, true);
          end.setUint16(10, files.length, true);
          end.setUint32(12, ds, true);
          end.setUint32(16, offset, true);
          return new Blob([...chunks, ...directory, end.buffer], { type: 'application/zip' });
        }
        const MAX = 128 * 1024 * 1024;
        async function read(files, stats = {}) {
          let remaining = MAX;
          const result = [],
            decode = new TextDecoder('utf-8', { fatal: true });
          Object.assign(stats, { skippedFiles: 0, skippedRows: 0 });
          function consume(data) {
            const rows = { skippedRows: 0 },
              parsed = parse(decode.decode(data), rows);
            if (!parsed.length) stats.skippedFiles++;
            else stats.skippedRows += rows.skippedRows;
            for (const chat of parsed) result.push(chat);
          }
          for (const file of files) {
            if (!/\.zip$/i.test(file.name)) {
              if (file.size > remaining) throw Error('limit');
              remaining -= file.size;
              consume(await file.arrayBuffer());
              continue;
            }
            // Only read the archive directory and conversation entries, never media.
            const tail = new DataView(
              await file.slice(Math.max(0, file.size - 65557)).arrayBuffer()
            );
            const u = (v, i) => v.getUint32(i, true),
              s = (v, i) => v.getUint16(i, true);
            let e = tail.byteLength - 22;
            while (
              e >= 0 &&
              (u(tail, e) !== 0x06054b50 || e + 22 + s(tail, e + 20) !== tail.byteLength)
            )
              e--;
            if (e < 0 || s(tail, e + 4) || s(tail, e + 6) || s(tail, e + 10) === 65535)
              throw Error('zip');
            const n = s(tail, e + 10),
              len = u(tail, e + 12),
              pos = u(tail, e + 16);
            if (len > 16 * 1024 * 1024 || pos + len > file.size) throw Error('zip');
            const cd = new DataView(await file.slice(pos, pos + len).arrayBuffer());
            let p = 0,
              found = false;
            for (let i = 0; i < n; i++) {
              if (u(cd, p) !== 0x02014b50) throw Error('zip');
              const name = new TextDecoder().decode(
                new Uint8Array(cd.buffer, p + 46, s(cd, p + 28))
              );
              const method = s(cd, p + 10),
                expected = u(cd, p + 16),
                cl = u(cd, p + 20),
                ul = u(cd, p + 24),
                at = u(cd, p + 42),
                flags = s(cd, p + 8);
              p += 46 + s(cd, p + 28) + s(cd, p + 30) + s(cd, p + 32);
              if (
                !/(^|\/)conversations(?:[-_]\d+)?\.json$/i.test(name) ||
                name.startsWith('__MACOSX/')
              )
                continue;
              found = true;
              if (ul > remaining || cl > MAX + 1048576) throw Error('limit');
              if (flags & 1 || ![0, 8].includes(method)) throw Error('zip');
              remaining -= ul;
              const hdr = new DataView(await file.slice(at, at + 30).arrayBuffer());
              if (u(hdr, 0) !== 0x04034b50) throw Error('zip');
              const start = at + 30 + s(hdr, 26) + s(hdr, 28);
              if (start + cl > pos) throw Error('zip');
              const raw = file.slice(start, start + cl);
              let bytes;
              if (method === 0) bytes = new Uint8Array(await raw.arrayBuffer());
              else {
                const stream = raw.stream().pipeThrough(new DecompressionStream('deflate-raw'));
                bytes = new Uint8Array(ul);
                let off = 0;
                for await (const chunk of stream) {
                  if (off + chunk.length > ul) throw Error('zip');
                  bytes.set(chunk, off);
                  off += chunk.length;
                }
                if (off !== ul) throw Error('zip');
              }
              if (bytes.length !== ul || crc(bytes) !== expected) throw Error('zip');
              consume(bytes);
            }
            if (!found) stats.skippedFiles++;
          }
          if (!result.length) throw Error('missing');
          return result;
        }
        function sampleFiles(kind, zh = false) {
          const text = (en, cn) => (zh ? cn : en);
          const row = (parent, role, value) => ({
            parent,
            message: { author: { role }, content: { content_type: 'text', parts: [value] } },
          });
          if (kind === 'photos')
            return [
              {
                title: text('Sharing photos', '分享照片'),
                current_node: 'email-reply',
                mapping: {
                  question: row(
                    null,
                    'user',
                    text(
                      'Tell the cycling club the photos are ready.',
                      '周六骑行的照片修好了，帮我在群里说一声。'
                    )
                  ),
                  draft: row(
                    'question',
                    'assistant',
                    text(
                      'The photos from Saturday’s ride are in our shared album.',
                      '周六骑行的照片已经放进共享相册了，大家自取。'
                    )
                  ),
                  private: row(
                    'draft',
                    'user',
                    text('Offer to send the originals by direct message.', '想要原片的可以私信我。')
                  ),
                  'private-reply': row(
                    'private',
                    'assistant',
                    text(
                      'For full-resolution copies, send me the photo numbers in a direct message.',
                      '想要原片的朋友，把照片编号私信发给我就行。'
                    )
                  ),
                  email: row(
                    'draft',
                    'user',
                    text(
                      'Ask for photo numbers at sam@example.org.',
                      '请大家把照片编号发到 lin@example.org。'
                    )
                  ),
                  'email-reply': row(
                    'email',
                    'assistant',
                    text(
                      'For originals, email your photo numbers to sam@example.org.',
                      '需要原片的话，把照片编号发到 lin@example.org 就好。'
                    )
                  ),
                },
              },
            ];
          if (kind === 'chatgpt')
            return [
              {
                title: text('CSV to JSON', 'CSV 转 JSON'),
                current_node: 'f',
                mapping: {
                  a: row(
                    null,
                    'user',
                    text(
                      'Convert this CSV to JSON. Keep the leading zeros.',
                      '转成 JSON，保留编号开头的零。'
                    ) + '\n\n    sku,qty\n    0007,12\n    0042,5'
                  ),
                  b: row(
                    'a',
                    'assistant',
                    '    [\n      { "sku": "0007", "qty": 12 },\n      { "sku": "0042", "qty": 5 }\n    ]'
                  ),
                  c: row(
                    'b',
                    'user',
                    text('Make it JSONL, one record per line.', '改成 JSONL，每行一条。')
                  ),
                  f: row(
                    'c',
                    'assistant',
                    '    {"sku":"0007","qty":12}\n    {"sku":"0042","qty":5}'
                  ),
                  d: row(
                    'b',
                    'user',
                    text(
                      'Add a warehouse field with the value A1.',
                      '加一列 warehouse，值都填 A1。'
                    )
                  ),
                  e: row(
                    'd',
                    'assistant',
                    '    [\n      { "sku": "0007", "qty": 12, "warehouse": "A1" },\n      { "sku": "0042", "qty": 5, "warehouse": "A1" }\n    ]'
                  ),
                },
              },
            ];
          return [
            {
              name: text('Git file history', 'Git 文件历史'),
              current_leaf_message_uuid: 'follow-code',
              chat_messages: [
                {
                  uuid: 'one',
                  sender: 'human',
                  text: text('Show the commit history of app.js.', '查一下 app.js 的提交记录。'),
                },
                {
                  uuid: 'two',
                  parent_message_uuid: 'one',
                  sender: 'assistant',
                  content: [{ type: 'text', text: 'git log -- app.js' }],
                },
                {
                  uuid: 'last',
                  parent_message_uuid: 'two',
                  sender: 'human',
                  text: text('Only the last three commits.', '只看最近三次提交。'),
                },
                {
                  uuid: 'last-code',
                  parent_message_uuid: 'last',
                  sender: 'assistant',
                  text: 'git log -3 -- app.js',
                },
                {
                  uuid: 'patch',
                  parent_message_uuid: 'two',
                  sender: 'human',
                  text: text('Show the diff for each commit.', '显示每次提交改了哪些行。'),
                },
                {
                  uuid: 'patch-code',
                  parent_message_uuid: 'patch',
                  sender: 'assistant',
                  text: 'git log -p -- app.js',
                },
                {
                  uuid: 'follow',
                  parent_message_uuid: 'two',
                  sender: 'human',
                  text: text('Include history before the rename.', '也要改名前的记录。'),
                },
                {
                  uuid: 'follow-code',
                  parent_message_uuid: 'follow',
                  sender: 'assistant',
                  text: 'git log --follow -- app.js',
                },
              ],
            },
            {
              name: text('Unix timestamps', 'Unix 时间戳'),
              chat_messages: [
                {
                  uuid: 'three',
                  sender: 'human',
                  text: text('Convert 1704067200 to UTC.', '1704067200 对应的 UTC 时间是多少？'),
                },
                { uuid: 'four', sender: 'assistant', text: '2024-01-01 00:00:00 UTC' },
              ],
            },
          ];
        }
        return {
          sampleFiles,
          normalize,
          branch,
          trace,
          captions,
          select,
          selected,
          parse,
          matches,
          excerpt,
          matchingPath,
          mask,
          plain,
          transcript,
          section,
          blocks,
          documentText,
          size,
          split,
          pack,
          read,
          crc,
        };
      })();
    