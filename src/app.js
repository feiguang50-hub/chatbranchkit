      'use strict';

      const $ = (id) => document.getElementById(id);
      const labels = {
        read: ['Reader', '阅读版'],
        format: ['Export format', '导出格式'],
        readPreview: ['Reading preview', '阅读版预览'],
        readFile: ['Save HTML', '保存 HTML'],
        print: ['Print / PDF', '打印 / PDF'],
        singleHint: [
          'One offline HTML file. The original title and date are left out.',
          '保存为单个网页文件，断网也能读。不包含原标题和日期。',
        ],
        help: ['Which file do I need?', '从哪里获取文件？'],
        guideFile: [
          'Open the ZIP from a ChatGPT or Claude data export. You can also drop it anywhere on this page.',
          '打开 ChatGPT 或 Claude 导出的 ZIP 压缩包，也可以把它直接拖到这个页面。',
        ],
        guideSplit: [
          'Already unzipped it? Choose conversations.json or select all the numbered conversation files together.',
          '已经解压了？打开 conversations.json。如果有多份带编号的对话文件，请一次选中它们。',
        ],
        gptGuide: ['ChatGPT instructions', 'ChatGPT 导出说明'],
        claudeGuide: ['Claude instructions', 'Claude 导出说明'],
        guidePrivacy: [
          'These links open the official help sites. Your archive stays on this device.',
          '以上链接会打开官方帮助页面。对话文件只在本机读取。',
        ],
        hideSelection: ['Redact this text', '隐藏这段文字'],
        maskAdded: ['Redacted in export', '导出时将隐藏这段文字'],
        rangeTip: [
          'Shift-click a checkbox to select a range.',
          '按住 Shift 点复选框，可连选多条。',
        ],
        plain: ['Copy text', '复制正文'],
        fullView: ['Full preview', '完整预览'],
        readSample: ['Save HTML', '保存 HTML'],
        empty: ['Export a conversation branch', '导出对话分支'],
        formats: [
          'ChatGPT or Claude exports in ZIP or JSON format',
          '支持 ChatGPT 和 Claude 导出的 ZIP、JSON 文件',
        ],
        load: ['Drop a file anywhere to open it', '文件可直接拖入窗口'],
        pick: ['Open files…', '打开文件…'],
        examples: ['Example', '示例'],
        gitExample: ['Git file history', 'Git 文件历史'],
        csvExample: ['CSV to JSON', 'CSV 转 JSON'],
        photoExample: ['Sharing photos', '分享照片'],
        pickRoute: ['Choose a follow-up', '选择一条追问'],
        editSample: ['Edit example', '编辑示例'],
        saveSample: ['Save .md', '保存 .md'],
        mask: ['Redact text', '隐藏文字'],
        maskHelp: [
          'One phrase per line. Matching text becomes [redacted] in the export only. Case-sensitive. 1,800 characters total.',
          '每行填一项，区分大小写，最多 1,800 字。导出时替换为 [redacted]。',
        ],
        privacy: ['Files stay on this device.', '文件只在本机处理。'],
        offline: ['Offline version', '离线版'],
        tooManyTerms: ['The list exceeds 1,800 characters.', '隐藏词超过 1,800 字。'],
        open: ['Open files…', '打开文件…'],
        demo: ['Sample', '示例'],
        chats: ['Chats', '对话'],
        search: ['Search chats', '搜索对话'],
        drop: ['Drop to open', '松开以打开文件'],
        clear: ['Close files', '关闭文件'],
        all: ['Select all', '全选'],
        transfer: ['Export', '导出'],
        budget: ['Characters per part', '每段字符上限'],
        save: ['Save Markdown', '保存 Markdown'],
        zip: ['Save ZIP', '保存 ZIP'],
        copy: ['Copy', '复制'],
        copyPart: ['Copy part', '复制本段'],
        preview: ['Markdown preview', 'Markdown 预览'],
        inspect: ['Preview', '预览'],
        edit: ['Back', '返回'],
        close: ['Close', '关闭'],
        excluded: ['Excluded', '不导出'],
        resume: ['Go back', '返回原对话'],
        paused: ['Previous chats are still open. Export paused.', '原对话已保留，暂时无法导出。'],
        gap: ['Missing earlier messages.', '缺少上文，分支可能不完整。'],
        noHits: ['No matches. Check spelling and case.', '没有匹配项，请检查大小写。'],
        noMatch: ['No results.', '没有搜索结果。'],
        invalid: [
          'Can’t read this file. Try conversations.json.',
          '文件无法读取。请试试 conversations.json。',
        ],
        missing: ['No conversations found in this file.', '文件里没有可读取的对话。'],
        limit: [
          'Too much data. Open fewer files or increase the part size.',
          '数据太多。请分批打开文件，或调高每段字数上限。',
        ],
        zipError: [
          'Extract the ZIP and open the conversation JSON files.',
          '请先解压，再打开里面的对话 JSON 文件。',
        ],
        reading: ['Reading files…', '正在读取…'],
        copied: ['Copied', '已复制'],
        manual: ['Copy the selected text.', '请复制下方已选中的文字。'],
        user: ['You', '我'],
        blank: ['This branch has no visible text.', '这个分支没有正文。'],
        warn: ['Attachments or non-text content omitted.', '附件或非文字内容未导出。'],
        none: ['No messages selected.', '未选消息。'],
        bad: ['Enter a whole number from 256 to 1,000,000.', '请填 256 到 1,000,000 之间的整数。'],
        reply: ['Replies', '选择回答'],
        prompt: ['Questions', '选择问题'],
        route: ['Branches', '对话分支'],
        endHere: ['End here', '到这里结束'],
        jump: ['Next branch point', '下一处分支'],
        more: ['Show more', '显示更多'],
        prev: ['Previous part', '上一段'],
        next: ['Next part', '下一段'],
        error: ['Broken message chain.', '消息顺序有误，无法读取此分支。'],
        confirmClear: [
          'Close the files and discard your selections?',
          '关闭文件并清除这次的选择吗？',
        ],
      };

      let zh = navigator.language.startsWith('zh');
      const t = (key) => labels[key][Number(zh)];
      const local = (en, cn) => (zh ? cn : en);
      const number = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
      const element = (tag, content = '', cls = '') => {
        const el = document.createElement(tag);
        el.className = cls;
        el.textContent = content;
        return el;
      };
      function icon(id) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const use = document.createElementNS(svg.namespaceURI, 'use');
        use.setAttribute('href', '#' + id);
        svg.setAttribute('aria-hidden', 'true');
        svg.append(use);
        return svg;
      }
      const samples = (kind) => Kit.sampleFiles(kind, zh).map(Kit.normalize);

      let chats = [],
        active = -1,
        path = 0,
        thread = [],
        pages = [],
        page = 0,
        reveal = null,
        sample = false,
        token = 0,
        timeout,
        delay,
        show = 100;
      let importStatus = '',
        skippedFiles = 0,
        skippedRows = 0;
      const small = matchMedia('(max-width:920px)');

      let format = 'read',
        cleanRows = [],
        demoRows = [],
        lastCheck = -1;
      function mount(node, query = '') {
        if (query && typeof node === 'string') {
          const frag = document.createDocumentFragment();
          messageText(frag, node, query);
          return frag;
        }
        if (typeof node === 'string') return document.createTextNode(node);
        const el = document.createElement(node.name);
        for (const [attr, value] of Object.entries(node.attrs)) el.setAttribute(attr, value);
        for (const child of node.children) el.append(mount(child, query));
        return el;
      }
      function readInto(view, rows, options = {}) {
        const { start = 0, shared = rows.length, short = false } = options;
        const content = document.createDocumentFragment();
        let length = 0;
        for (let i = start; i < rows.length; i++) {
          const m = rows[i];
          const clipped = short && m.text.length > 8000;
          const row = clipped ? { ...m, text: m.text.slice(0, 8000) + '…' } : m;
          const block = mount(Kit.section(row, i, zh));
          if (i >= shared) block.classList.add('follow');
          content.append(block);
          length += m.text.length;
          if (short && (i - start === 7 || length >= 8000)) {
            if (clipped || i + 1 < rows.length) {
              const more = element('button', t('fullView'), 'link');
              more.onclick = review;
              content.append(more);
            }
            break;
          }
        }
        view.replaceChildren(content);
        view.scrollTop = 0;
      }
      function showFormat() {
        const read = format === 'read';
        for (const group of document.querySelectorAll('[data-format]')) {
          group.setAttribute('aria-label', t('format'));
          for (const b of group.children)
            b.setAttribute('aria-pressed', String(b.dataset.mode === format));
        }
        $('sampleRead').hidden = $('liveRead').hidden = $('reviewRead').hidden = !read;
        $('sampleText').hidden = $('liveText').hidden = $('reviewText').hidden = read;
        $('singleHint').hidden = $('print').hidden = !read;
        $('splitLimit').hidden = $('partNav').hidden = read;
        $('liveLabel').textContent = $('reviewTitle').textContent = t(
          read ? 'readPreview' : 'preview'
        );
        for (const name of ['sampleRead', 'liveRead', 'reviewRead'])
          $(name).setAttribute('aria-label', t('readPreview'));
        $('saveSample').querySelector('span').textContent = t(read ? 'readSample' : 'saveSample');
        $('copySample').querySelector('span').textContent = t(read ? 'plain' : 'copy');
      }
      for (const btn of document.querySelectorAll('[data-mode]')) {
        btn.onclick = () => {
          format = btn.dataset.mode;
          showFormat();
          showExample();
          if (chats.length) update();
        };
      }
      function saveReader(rows, name) {
        if (!rows.length) return;
        const bytes = Kit.documentText(rows, zh, $('readingStyle').textContent);
        downloadBlob(new Blob([bytes], { type: 'text/html;charset=utf-8' }), name + '.html');
      }
      $('help').onclick = () => $('guide').showModal();
      $('closeGuide').onclick = () => $('guide').close();
      $('hideEmails').onchange = () => update(true, undefined, true);
      $('print').onclick = () => window.print();
      window.addEventListener('beforeprint', () => {
        // Never print the archive list, original conversation, rules or unselected replies.
        readInto($('printCopy'), chats.length ? cleanRows : demoRows);
      });
      window.addEventListener('afterprint', () => $('printCopy').replaceChildren());
      // Only offer a literal selection from a visible message, never UI text.
      let phrase = '';
      function clearPhrase() {
        phrase = '';
        $('maskSelection').hidden = true;
      }
      function offerRedaction() {
        const selection = document.getSelection();
        if (
          !selection?.rangeCount ||
          selection.isCollapsed ||
          $('drawer').open ||
          $('review').open ||
          $('manual').open ||
          !chats.length
        )
          return clearPhrase();
        const range = selection.getRangeAt(0);
        const common = range.commonAncestorContainer;
        const body = (common.nodeType === 1 ? common : common.parentElement)?.closest('.msg .body');
        const value = selection.toString().trim();
        if (!body || !value || value.includes('\n') || Kit.size(value) > 1800) return clearPhrase();
        const message = thread[Number(body.closest('.msg').dataset.index)];
        if (!message?.text.includes(value)) return clearPhrase();
        const bounds = range.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return clearPhrase();
        phrase = value;
        const button = $('maskSelection');
        button.hidden = false;
        button.style.left =
          Math.max(6, Math.min(innerWidth - button.offsetWidth - 6, bounds.left)) + 'px';
        button.style.top =
          (bounds.top > 55 ? bounds.top - button.offsetHeight - 6 : bounds.bottom + 6) + 'px';
      }
      document.addEventListener('selectionchange', offerRedaction);
      $('reader').addEventListener('scroll', clearPhrase);
      $('maskSelection').onmousedown = (event) => event.preventDefault();
      $('maskSelection').onclick = () => {
        if (!phrase) return;
        const terms = $('terms');
        if (!terms.value.split('\n').some((s) => s.trim() === phrase))
          terms.value = [terms.value.trim(), phrase].filter(Boolean).join('\n');
        document.getSelection()?.removeAllRanges();
        clearPhrase();
        $('redactions').open = true;
        update(true, undefined, true);
        if (small.matches) openDrawer('transfer');
        else notice(Kit.size(terms.value) > 1800 ? t('tooManyTerms') : t('maskAdded'));
      };
      function notice(text) {
        clearTimeout(timeout);
        $('notice').textContent = text;
        $('notice').hidden = !text;
        if (text) timeout = setTimeout(() => ($('notice').hidden = true), 2500);
      }
      function openDrawer(panel) {
        if (!small.matches || !chats.length) return;
        const drawer = $('drawer');
        drawer.append($(panel));
        drawer.setAttribute('aria-label', t(panel === 'rail' ? 'chats' : 'transfer'));
        drawer.showModal();
      }
      function closeDrawer() {
        if (!$('drawer').open) return;
        if ($('drawer').contains($('rail'))) $('reader').before($('rail'));
        if ($('drawer').contains($('transfer'))) $('reader').after($('transfer'));
        $('drawer').close();
      }
      function language() {
        document.documentElement.lang = zh ? 'zh-CN' : 'en';
        document.title = local('ChatBranchKit · Conversation export', 'ChatBranchKit · 对话导出');
        $('webTools').hidden = !['http:', 'https:'].includes(location.protocol);
        $('lang').textContent = local('中文', 'English');
        document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
        showFormat();
        showExample();
        $('query').placeholder = t('search');
        $('jump').title = t('jump');
        for (const [id, key] of Object.entries({
          openLibrary: 'chats',
          query: 'search',
          prev: 'prev',
          next: 'next',
          back: 'prev',
          forward: 'next',
          shut: 'close',
          library: 'chats',
        })) {
          $(id).setAttribute('aria-label', t(key));
        }
        if (sample) {
          chats = samples(sample).map((chat, i) =>
            Object.assign(chat, { excluded: chats[i].excluded, lastPath: chats[i].lastPath })
          );
        }
        library();
        display(false);
      }
      function dateText(c) {
        if (!c.date) return '';
        return new Date(c.date).toLocaleDateString(local('en-US', 'zh-CN'), {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC',
        });
      }
      function showImport() {
        const issue = $('importIssue'),
          failed = importStatus && importStatus !== 'reading';
        const notes = [];
        if (importStatus) notes.push(t(importStatus));
        if (failed && chats.length) notes.push(t('paused'));
        if (!importStatus) {
          if (skippedFiles)
            notes.push(
              zh
                ? '跳过 ' + skippedFiles + ' 个没有可用对话的文件。'
                : 'Files with no usable conversations skipped: ' + skippedFiles + '.'
            );
          if (skippedRows)
            notes.push(
              zh
                ? '跳过 ' + skippedRows + ' 条无法识别的对话。'
                : 'Unrecognized conversations skipped: ' + skippedRows + '.'
            );
        }
        $('homeIssue').hidden = !notes.length || !!chats.length;
        $('homeIssue').classList.toggle('reading', importStatus === 'reading');
        $('saveSample').disabled =
          $('copySample').disabled =
          $('editSample').disabled =
            importStatus === 'reading';
        $('homeIssue').textContent = chats.length ? '' : notes.join(' ');
        issue.hidden = !notes.length;
        $('importText').textContent = notes.join(' ');
        $('resume').hidden = !failed || !chats.length;
      }
      function choose(i) {
        const chat = chats[i],
          q = $('query').value.trim().toLowerCase();
        const target =
          !q || chat.title.toLowerCase().includes(q) ? chat.lastPath : Kit.matchingPath(chat, q);
        const reset = active !== i || path !== target;
        active = i;
        path = target;
        closeDrawer();
        library();
        display(reset);
        const hit = $('messages').querySelector('mark');
        if (hit) hit.scrollIntoView({ block: 'center' });
        else $('reader').scrollTop = 0;
      }
      function library() {
        showImport();
        $('collection').textContent = sample
          ? t('demo') + ' · ' + chats[0].source
          : t('chats') + ' (' + chats.length + ')';
        $('clear').hidden = !chats.length && !importStatus;
        const box = $('library'),
          offset = box.scrollTop;
        box.replaceChildren();
        let total = 0;
        const query = $('query').value.trim().toLowerCase();
        for (const [i, c] of chats.entries()) {
          const snippet = Kit.excerpt(c, query);
          if (snippet === null) continue;
          if (++total > show) break;
          const btn = element('button', '', 'chat');
          btn.setAttribute('aria-pressed', String(active === i));
          btn.title = c.title;
          const name = element('strong');
          name.dir = 'auto';
          messageText(name, c.title, query.slice(0, 500));
          btn.append(name);
          if (snippet) {
            const found = element('span', '', 'excerpt');
            found.dir = 'auto';
            messageText(found, snippet, query.slice(0, 500));
            btn.append(found);
          }
          btn.append(element('small', [c.source, dateText(c)].filter(Boolean).join(' · ')));
          btn.onclick = () => choose(i);
          box.append(btn);
        }
        if (!total && chats.length) box.append(element('p', t('noMatch'), 'note'));
        if (total > show) {
          const more = element('button', t('more'), 'link');
          more.id = 'more';
          more.onclick = () => {
            show += 100;
            library();
          };
          box.append(more);
        }
        box.scrollTop = offset;
      }

      function forkPicker(fork, index) {
        const block = element('div', '', 'fork');
        block.setAttribute('role', 'group');
        const role = fork.choices[0].first?.role;
        const sameRole = role && fork.choices.every((c) => c.first?.role === role);
        const label = t(sameRole ? (role === 'user' ? 'prompt' : 'reply') : 'route');
        block.setAttribute('aria-label', label);
        const heading = element('p', label);
        heading.prepend(icon('tree'));
        block.append(heading);
        const snippets = Kit.captions(fork.choices);
        for (const [i, choice] of fork.choices.entries()) {
          const row = element('div', '', 'option'),
            btn = element('button');
          const selected = choice.id === fork.pick;
          btn.setAttribute('aria-pressed', String(selected));
          const caption = element(
            'span',
            choice.first ? snippets[i] : t(choice.id === null ? 'endHere' : 'blank')
          );
          caption.dir = 'auto';
          btn.append(caption);
          if (selected) btn.append(icon('tick'));
          btn.onclick = () => {
            if (selected) return;
            const y = block.getBoundingClientRect().top;
            path = choice.index;
            display(true, fork.at);
            const next = $('messages').querySelectorAll('.fork')[index];
            if (next) {
              $('reader').scrollTop += next.getBoundingClientRect().top - y;
              next.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
            }
          };
          row.append(btn);
          block.append(row);
        }
        return block;
      }
      function messageText(el, text, query) {
        if (!query || !text.toLowerCase().includes(query)) {
          el.append(text);
          return;
        }
        // A literal match only. Quoted snippets cannot inject markup.
        const escape = query.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
        const match = new RegExp(escape, 'iu').exec(text);
        if (!match) {
          el.append(text);
          return;
        }
        el.append(
          text.slice(0, match.index),
          element('mark', match[0]),
          text.slice(match.index + match[0].length)
        );
      }
      function messageRow(c, m, i, query) {
        const row = element('section', '', 'msg'),
          check = document.createElement('input');
        const speaker = m.role === 'user' ? t('user') : c.source;
        row.dataset.index = String(i);
        check.id = 'check-' + i;
        check.type = 'checkbox';
        check.checked = !c.excluded.has(m.id);
        check.setAttribute('aria-label', speaker + ' · ' + m.text.slice(0, 70));
        check.onclick = (event) => {
          if (event.shiftKey && lastCheck >= 0) {
            const first = Math.min(i, lastCheck),
              last = Math.max(i, lastCheck);
            Kit.select(c, thread.slice(first, last + 1), check.checked);
            for (let j = first; j <= last; j++) $('check-' + j).checked = check.checked;
          }
          lastCheck = i;
        };
        check.onchange = () => {
          Kit.select(c, [m], check.checked);
          update();
        };
        const label = element('label');
        label.htmlFor = check.id;
        label.dataset.number = String(i + 1).padStart(2, '0');
        label.append(element('strong', speaker), element('small', t('excluded')));
        const body = element('div', '', 'body reading');
        body.dir = 'auto';
        for (const node of Kit.blocks(m.text)) body.append(mount(node, query));
        // Searching for literal Markdown can cross formatting boundaries.
        if (query && m.text.toLowerCase().includes(query) && !body.querySelector('mark')) {
          body.replaceChildren();
          messageText(body, m.text, query);
        }
        row.append(check, label, body);
        return row;
      }
      function display(reset, forkStart) {
        lastCheck = -1;
        clearPhrase();
        const c = chats[active],
          box = $('messages');
        box.replaceChildren();
        $('title').textContent = c?.title || t('empty');
        $('meta').hidden = $('byline').hidden = !c;
        $('source').textContent = c?.source || '';
        $('date').textContent = c ? dateText(c) : '';
        $('slash').hidden = !c?.date;
        if (c) c.lastPath = path;
        const warnings = [];
        let forks = [];
        try {
          const result = Kit.trace(c, path);
          thread = result.messages;
          forks = result.forks;
          if (result.missingParent) warnings.push(t('gap'));
        } catch {
          thread = [];
          warnings.push(t('error'));
        }
        if (c?.omitted) warnings.push(t('warn'));
        $('warn').hidden = !warnings.length;
        $('warn').textContent = warnings.join(' ');
        $('length').textContent = local(
          number(thread.length, 'message'),
          thread.length + ' 条消息'
        );
        $('jump').hidden = !forks.length;
        $('jump').textContent =
          c && forks.length
            ? local(c.leaves.length + ' branches', c.leaves.length + ' 个分支')
            : '';
        if (!thread.length && !forks.length)
          box.append(element('p', t(c ? 'blank' : 'load'), 'note'));
        const query = $('query').value.trim().toLowerCase().slice(0, 500);
        let next = 0;
        for (let i = 0; i <= thread.length; i++) {
          while (forks[next]?.at === i) {
            box.append(forkPicker(forks[next], next));
            next++;
          }
          if (i < thread.length) box.append(messageRow(c, thread[i], i, query));
        }
        update(reset, forkStart);
      }
      function showSelection(count) {
        const meter = $('meter');
        meter.replaceChildren();
        meter.hidden = !thread.length;
        meter.classList.toggle('segmented', thread.length <= 24);
        if (thread.length <= 24) {
          for (const m of thread)
            meter.append(element('i', '', chats[active].excluded.has(m.id) ? 'off' : ''));
        } else {
          const progress = element('i');
          progress.style.width = (count / thread.length) * 100 + '%';
          meter.append(progress);
        }
      }
      function update(reset = true, forkStart, findRedaction = false) {
        const selected = Kit.selected(chats[active], thread),
          count = selected.length,
          excluded = thread.length - count;
        $('all').disabled = !thread.length;
        $('all').checked = !!thread.length && !excluded;
        $('all').indeterminate = count > 0 && excluded > 0;
        const budget = $('budget').valueAsNumber;
        const stats = { replacements: 0, emails: 0 },
          terms = $('terms').value,
          notes = [];
        reveal = null;
        if (forkStart !== undefined) {
          // The branch itself may start with an excluded message.
          let pos = forkStart;
          while (pos < thread.length && chats[active].excluded.has(thread[pos].id)) pos++;
          if (pos < thread.length) reveal = { id: thread[pos].id };
        }
        let reason = importStatus ? t(importStatus) : t('none');
        try {
          cleanRows = importStatus ? [] : Kit.mask(selected, terms, stats, $('hideEmails').checked);
          if (format === 'read' && findRedaction) {
            const changed = cleanRows.find((m, i) => m.text !== selected[i].text);
            if (changed) reveal = { id: changed.id };
          }
          pages =
            format === 'read'
              ? cleanRows.length
                ? [Kit.plain(cleanRows, zh)]
                : []
              : Kit.split(cleanRows, budget, zh, reveal);
        } catch (e) {
          pages = [];
          cleanRows = [];
          reason = t(
            e.message === 'budget' ? 'bad' : e.message === 'tooManyTerms' ? 'tooManyTerms' : 'limit'
          );
        }
        if (reset || page >= pages.length) page = pages.length ? (reveal?.part ?? 0) : 0;
        const n = pages.length;
        $('source').textContent =
          (chats[active]?.source || '') +
          (stats.replacements ? local(' · Original', ' · 原文') : '');
        showSelection(count);
        $('rangeTip').hidden = thread.length < 10;
        $('emailOption').hidden = !stats.emails && !$('hideEmails').checked;
        $('emailText').textContent = local(
          'Hide detected emails (' + stats.emails + ')',
          '隐藏识别到的邮箱（' + stats.emails + '）'
        );
        $('count').textContent = n
          ? local(
              count + ' of ' + number(thread.length, 'message'),
              '已选 ' + count + ' / ' + thread.length + ' 条消息'
            )
          : reason;
        if (excluded) notes.push(local(excluded + ' excluded', '已排除 ' + excluded + ' 条'));
        if (stats.replacements)
          notes.push(
            local(
              stats.replacements + ' redacted in export',
              '导出时隐藏 ' + stats.replacements + ' 处'
            )
          );
        const noHits = !!(n && stats.unmatched);
        if (noHits)
          notes.push(
            !stats.replacements
              ? t('noHits')
              : local(
                  number(stats.unmatched, 'phrase') + ' unmatched',
                  '另有 ' + stats.unmatched + ' 项未匹配'
                )
          );
        const atLeft =
          n &&
          cleanRows.some((m) =>
            $('hideEmails').checked
              ? /[@＠]/.test(m.text)
              : (!stats.emails && /\S[@＠]\S/u.test(m.text)) || /\S＠\S/u.test(m.text)
          );
        $('findAt').hidden = !atLeft;
        $('findAt').textContent = local('Find @', '定位 @');
        if (atLeft)
          notes.push(local('Check remaining @ signs in Preview.', '预览里仍有 @，请核对。'));
        $('audit').hidden = !!importStatus || !notes.length;
        $('audit').classList.toggle('attention', !!noHits || !!atLeft);
        $('audit').textContent = notes.join(' · ');
        $('reviewStatus').textContent = [$('warn').textContent, $('audit').textContent]
          .filter(Boolean)
          .join(' ');
        $('save').querySelector('span').textContent = $('download').textContent = t(
          format === 'read' ? 'readFile' : n > 1 ? 'zip' : 'save'
        );
        $('copy').querySelector('span').textContent = t(
          format === 'read' ? 'plain' : n > 1 ? 'copyPart' : 'copy'
        );
        $('copy').disabled =
          $('save').disabled =
          $('inspect').disabled =
          $('download').disabled =
            !n;
        $('pager').hidden = !n || format === 'read';
        turn();
      }
      function previewAt(node, text) {
        node.textContent = text;
        node.scrollTop = 0;
        if (
          !text ||
          reveal?.part !== page ||
          !node.clientHeight ||
          node.scrollHeight <= node.clientHeight
        )
          return;
        const line = document.createRange();
        line.setStart(node.firstChild, reveal.offset);
        line.setEnd(node.firstChild, reveal.offset + 1);
        node.scrollTop = Math.max(
          0,
          line.getBoundingClientRect().top - node.getBoundingClientRect().top - 24
        );
      }
      function turn() {
        const reading = format === 'read';
        const text = pages[page] || '';
        $('live').hidden = !text;
        previewAt($('liveText'), reading ? '' : text);
        previewAt($('reviewText'), !reading && $('review').open ? text : '');
        const start = reveal
          ? Math.max(
              0,
              cleanRows.findIndex((m) => m.id === reveal.id)
            )
          : 0;
        $('liveLabel').textContent =
          reading && start
            ? local('Preview from message ' + (start + 1), '从第 ' + (start + 1) + ' 条预览')
            : t(reading ? 'readPreview' : 'preview');
        readInto($('liveRead'), reading ? cleanRows : [], { start, short: true });
        const full = $('reviewRead');
        if (reading && $('review').open) {
          readInto(full, cleanRows);
          if (start) full.children[start]?.scrollIntoView({ block: 'start' });
        } else full.replaceChildren();
        if (reading) return;
        const n = Kit.size(text);
        $('position').textContent = page + 1 + ' / ' + pages.length;
        const single = pages.length === 1;
        const part = single ? '' : $('position').textContent + ' · ';
        $('pageLabel').textContent = part + local(number(n, 'character'), n + ' 个字符');
        $('prev').hidden = $('next').hidden = $('back').hidden = $('forward').hidden = single;
        $('back').disabled = $('prev').disabled = !page;
        $('forward').disabled = $('next').disabled = page >= pages.length - 1;
      }
      function replace(items, isDemo = false, stats = {}, startPath = 0) {
        ++token;
        chats = items;
        active = items.length ? 0 : -1;
        path = startPath;
        sample = isDemo;
        show = 100;
        importStatus = '';
        skippedFiles = stats.skippedFiles || 0;
        skippedRows = stats.skippedRows || 0;
        clearTimeout(delay);
        $('file').value = '';
        $('query').value = '';
        $('terms').value = '';
        $('hideEmails').checked = false;
        $('printCopy').replaceChildren();
        $('guide').close();
        $('redactions').open = false;
        $('review').close();
        closeManual();
        closeDrawer();
        $('home').scrollTop = 0;
        $('home').hidden = !!items.length;
        if (!items.length) showExample();
        $('workspace').hidden = !items.length;
        document.body.classList.toggle('editing', !!items.length);
        notice('');
        library();
        display(true);
        for (const id of ['reader', 'library', 'transfer']) $(id).scrollTop = 0;
      }
      async function openFiles(list) {
        const files = [...list];
        if (!files.length) return;
        const id = ++token,
          stats = {};
        $('review').close();
        closeManual();
        notice('');
        importStatus = 'reading';
        showImport();
        update();
        try {
          const data = await Kit.read(files, stats);
          if (id !== token) return;
          replace(data, false, stats);
          if (skippedFiles || skippedRows) openDrawer('rail');
        } catch (e) {
          if (id !== token) return;
          importStatus =
            { limit: 'limit', missing: 'missing', zip: 'zipError' }[e.message] || 'invalid';
          showImport();
          update();
          if (!$('drawer').open) openDrawer('rail');
        }
      }
      $('resume').onclick = () => {
        importStatus = '';
        showImport();
        update();
        closeDrawer();
      };
      $('browse').onclick = $('open').onclick = () => $('file').click();
      // The examples use the same parsed paths and Markdown writer as imported files.
      // Keep them separate from the user's chats, search, and redaction state.
      let samplePath = 0;
      function showExample() {
        const kind = $('exampleKind').value;
        $('sampleMap').classList.toggle('prose', kind === 'photos');
        const chat = samples(kind)[0];
        const result = Kit.trace(chat, samplePath);
        const fork = result.forks[0];
        const [query, reply] = result.messages;
        $('sampleQuery').textContent = query.text.split('\n')[0];
        $('sampleReply').textContent = reply.text.trim().replace(/\s+/g, ' ');
        const map = $('routes');
        map.replaceChildren();
        for (const choice of fork.choices) {
          const index = choice.index;
          const branch = Kit.branch(chat, index);
          const route = element('label', '', 'route');
          const radio = element('input');
          radio.type = 'radio';
          radio.name = 'branch';
          radio.checked = samplePath === index;
          radio.value = String(index);
          radio.onchange = () => {
            samplePath = index;
            samplePreview(branch, fork.at);
          };
          const body = element('span', '', 'routeText');
          body.append(
            branch[fork.at].text,
            element('code', branch[fork.at + 1].text.trim().replace(/\s+/g, ' ')),
            icon('tick')
          );
          route.append(radio, body);
          map.append(route);
        }
        samplePreview(result.messages, fork.at);
      }
      function samplePreview(messages, shared) {
        demoRows = messages;
        readInto($('sampleRead'), messages, { shared });
        const readView = $('sampleRead');
        readView.scrollTop =
          readView.scrollHeight > readView.clientHeight + 1 ? readView.scrollHeight : 0;
        const text = Kit.split(messages, 4000, zh)[0];
        const view = $('sampleText');
        const rows = text.split('\n');
        const body = document.createDocumentFragment();
        let message = 0;
        rows.forEach((row, i) => {
          if (i === rows.length - 1 && !row) return;
          if (row.startsWith('## ')) message++;
          const line = element('span', row + (i < rows.length - 1 ? '\n' : ''), 'line');
          line.dataset.n = String(i + 1);
          line.classList.toggle('heading', row.startsWith('#'));
          line.classList.toggle('follow', message > shared && !!row.trim() && !row.startsWith('#'));
          body.append(line);
        });
        view.replaceChildren(body);
        // The final answer can be below the fold on a phone or in a long example.
        view.scrollTop = view.scrollHeight;
        const amount = Kit.size(format === 'read' ? Kit.plain(messages, zh) : text);
        $('sampleStats').textContent = local(
          number(messages.length, 'message') + ' · ' + number(amount, 'character'),
          messages.length + ' 条消息 · ' + amount + ' 个字符'
        );
      }
      $('exampleKind').onchange = () => {
        samplePath = 0;
        showExample();
      };
      $('editSample').onclick = () => {
        const kind = $('exampleKind').value;
        $('budget').value = $('budget').defaultValue;
        replace(samples(kind), kind, {}, samplePath);
      };
      function closeManual() {
        $('manual').close();
        $('manualText').value = '';
      }
      $('done').onclick = closeManual;
      $('manual').oncancel = closeManual;
      function manualCopy(text) {
        $('manualText').value = text;
        $('manual').showModal();
        $('manualText').focus();
        $('manualText').select();
      }
      const sampleCopy = () =>
        format === 'read' ? Kit.plain(demoRows, zh) : $('sampleText').textContent;
      $('copySample').onclick = async () => {
        const text = sampleCopy();
        try {
          await navigator.clipboard.writeText(text);
          if (!$('home').hidden) notice(t('copied'));
        } catch {
          if ($('home').hidden || text !== sampleCopy()) return;
          manualCopy(text);
        }
      };
      $('saveSample').onclick = () =>
        format === 'read'
          ? saveReader(demoRows, 'example')
          : saveParts([$('sampleText').textContent], 'example');
      $('file').onchange = (e) => {
        openFiles(e.target.files);
        e.target.value = '';
      };
      document.addEventListener('dragover', (e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        document.body.classList.add('drag');
      });
      document.addEventListener('dragleave', (e) => {
        if (!e.relatedTarget) document.body.classList.remove('drag');
      });
      document.addEventListener('drop', (e) => {
        e.preventDefault();
        document.body.classList.remove('drag');
        openFiles(e.dataTransfer.files);
      });
      $('clear').onclick = () => {
        if (sample || !chats.length || confirm(t('confirmClear'))) replace([]);
      };
      $('query').oninput = () => {
        clearTimeout(delay);
        for (const mark of $('messages').querySelectorAll('mark'))
          mark.replaceWith(mark.textContent);
        delay = setTimeout(() => {
          show = 100;
          library();
          $('library').scrollTop = 0;
        }, 110);
      };
      $('query').onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          clearTimeout(delay);
          library();
          $('library').querySelector('button.chat')?.click();
        }
      };
      $('lang').onclick = () => {
        zh = !zh;
        language();
      };
      $('all').onchange = () => {
        lastCheck = -1;
        Kit.select(chats[active], thread, $('all').checked);
        for (const box of document.querySelectorAll('.msg input')) box.checked = $('all').checked;
        update();
      };
      $('jump').onclick = () => {
        const points = Array.from(document.querySelectorAll('.fork'));
        const top = $('reader').getBoundingClientRect().top;
        const target = points.find((f) => f.getBoundingClientRect().top > top + 30) || points[0];
        if (target) {
          target.scrollIntoView({ block: 'start' });
          target.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
        }
      };
      $('budget').oninput = () => update();
      $('terms').oninput = () => update(true, undefined, true);
      $('prev').onclick = $('back').onclick = () => {
        if (page > 0) {
          page--;
          turn();
        }
      };
      $('next').onclick = $('forward').onclick = () => {
        if (page < pages.length - 1) {
          page++;
          turn();
        }
      };
      function review() {
        if (!pages.length) return;
        $('reviewStatus').textContent = [$('warn').textContent, $('audit').textContent]
          .filter(Boolean)
          .join(' ');
        clearPhrase();
        $('review').showModal();
        turn();
      }
      // Search only the actual preview, including other Markdown parts.
      // No highlights are written into the download, clipboard or print copy.
      $('findAt').onclick = () => {
        const reading = format === 'read';
        const root = $(reading ? 'reviewRead' : 'reviewText');
        const previous = root.querySelector('mark');
        function next(after) {
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          if (after) walker.currentNode = after.firstChild;
          while (walker.nextNode()) {
            const node = walker.currentNode;
            const pos = node.data.search(/[@＠]/);
            if (pos === -1) continue;
            const range = new Range();
            range.setStart(node, pos);
            range.setEnd(node, pos + 1);
            const marker = document.createElement('mark');
            range.surroundContents(marker);
            if (previous && previous.isConnected) {
              const parent = previous.parentNode;
              previous.replaceWith(previous.textContent);
              parent.normalize();
            }
            marker.scrollIntoView({ block: 'center', inline: 'nearest' });
            return true;
          }
          return false;
        }
        if (next(previous)) return;
        if (!reading) {
          for (let i = 1; i < pages.length; i++) {
            const part = (page + i) % pages.length;
            if (/[@＠]/.test(pages[part])) {
              page = part;
              turn();
              break;
            }
          }
        }
        if (previous?.isConnected) {
          const parent = previous.parentNode;
          previous.replaceWith(previous.textContent);
          parent.normalize();
        }
        next();
      };
      $('inspect').onclick = review;
      $('closeReview').onclick = () => $('review').close();
      $('review').onclose = () => {
        if (!$('review').open) {
          $('reviewText').textContent = '';
          $('reviewRead').replaceChildren();
        }
      };
      $('copy').onclick = async () => {
        if (!pages.length) return;
        const text = pages[page];
        try {
          await navigator.clipboard.writeText(text);
          closeDrawer();
          notice(t('copied'));
        } catch {
          if (text !== pages[page]) return;
          manualCopy(text);
        }
      };
      $('save').onclick = $('download').onclick = () =>
        format === 'read' ? saveReader(cleanRows, 'conversation') : saveParts(pages);
      function saveParts(parts, basename = 'chatbranchkit') {
        if (!parts.length) return;
        const zip = parts.length > 1;
        const blob = zip
          ? Kit.pack(parts.map((p, i) => ['part-' + String(i + 1).padStart(5, '0') + '.md', p]))
          : new Blob(parts, { type: 'text/markdown;charset=utf-8' });
        downloadBlob(blob, basename + '.' + (zip ? 'zip' : 'md'));
      }
      function downloadBlob(blob, filename) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }
      $('openLibrary').onclick = () => openDrawer('rail');
      $('openSettings').onclick = () => openDrawer('transfer');
      $('shut').onclick = closeDrawer;
      $('drawer').oncancel = (e) => {
        e.preventDefault();
        closeDrawer();
      };
      $('drawer').onclick = (e) => {
        if (e.target === $('drawer')) closeDrawer();
      };
      small.addEventListener('change', closeDrawer);
      document.addEventListener('keydown', (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || $('manual').open) return;
        if ($('review').open) {
          if (e.key === 'ArrowRight') $('forward').click();
          if (e.key === 'ArrowLeft') $('back').click();
          return;
        }
        if (chats.length && e.key === '/' && !e.target.matches('input,textarea')) {
          e.preventDefault();
          closeDrawer();
          openDrawer('rail');
          $('query').focus();
          $('query').select();
        }
      });
      replace([]);
      language();
      // A fixed example link. No file paths, transcript text or settings are loaded from a URL.
      if (location.hash === '#photos') {
        $('exampleKind').value = 'photos';
        showExample();
        $('editSample').click();
        if (small.matches) openDrawer('transfer');
      }
