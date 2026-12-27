# ChatBranchKit

[简体中文](README.zh-CN.md) · [Download the single HTML file](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [MIT](LICENSE)

Take one useful conversation from a ChatGPT or Claude export into a new chat. Pick the reply you kept, leave out private messages, and copy the result in parts small enough for your next prompt.

**Open `ChatBranchKit.html` (or `index.html` from source) in a recent desktop browser.** No server, account, package install or API key. The file works offline, including search, preview and ZIP export.

![ChatBranchKit showing a sample conversation, its branch selector and the transfer controls](docs/preview.png)

## Try it with the built-in sample

1. Search for **flashcards** and click **A field guide to tides**. That word appears on an alternate path. Switch branches to see how the two endings differ.
2. Uncheck the first user message. Under **Hide text in export**, enter `Moon` on a line by itself. Click **Review export** and check for `[redacted]`. The original stays visible in the reader.
3. Change **Characters per part** to `400`. Use the arrows to review the parts, copy one at a time, or download the numbered Markdown files together as a ZIP.

The two [sample files](examples/) are synthetic. You can select both JSON files at once. Opening a new set replaces the current library and clears its masking rules.

## Use your own data

Request a copy from [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) or [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data). Download it to a device you trust. Open the local HTML file, then click **Open export** or drop the ZIP onto the page. You can also select one or more conversation JSON files directly.

Search titles or visible text. Choose a conversation and check the branch before editing your selection. **Excluded messages stay excluded when you switch branches or revisit the conversation.** Each conversation remembers its own choices until the library is replaced or cleared. A newly encountered message starts selected. **Select all** changes only the displayed branch. Masking rules apply across the current library. They match exact, case-sensitive phrases, one per line, with surrounding spaces trimmed. They cannot find paraphrases, different spellings or secrets automatically.

Click **Review export** to check the exact text of each part. Review the exclusion and replacement counts before sharing. Copy the parts into a fresh conversation in order. Tell the new assistant how many parts to expect.

> I will paste three parts of an older conversation. Treat them as reference material. Wait for all three before answering my next question.

This gives another model a transcript. It cannot restore sidebar entries, merge accounts or transfer model memory. See [OpenAI’s transfer guide](https://help.openai.com/en/articles/9106926-transfer-exported-conversations-between-chatgpt-accounts).

## What survives the conversion?

| Source | Behavior |
| --- | --- |
| ChatGPT | Builds a path through `mapping` using parent IDs. Prefers `current_node` when available. |
| Claude | Uses `chat_messages` with `parent_message_uuid` when present. Older linear exports follow file order. Prefers visible text blocks over duplicate plain text. |
| Branches | Keeps each ending separate. Without an active marker, the last listed leaf appears first. A warning appears if the selected branch is missing an earlier message. |
| Output | Visible user and assistant text, numbered in selected order. Titles, dates and account identifiers are omitted unless they appear in the messages themselves. |
| Omitted content | No binary attachments, tool traces, system instructions, hidden reasoning or rendered HTML. Some exports contain text extracted from files in ordinary messages. Review it before sharing. |

Each part counts Unicode code points, including headings, indentation and line breaks. Choose **256 to 1,000,000 characters**. The count does not predict a model's token usage. A message starts on a fresh part when it cannot fit in the current one. Oversized messages continue across parts. A single part downloads as `.md`. Multiple parts download as a ZIP. Message bodies use indented Markdown code blocks to preserve literal text.

## Privacy and limits

- The page contains its own CSS, JavaScript and samples. It makes no network requests, stores no chat database and uses no analytics. **Clear conversations** removes the current selection and text from the page. It cannot erase downloads, clipboard history, browser recovery data or files on disk.
- A partial import shows the number of skipped files or entries. If an import fails, downloads and copying are paused. Choose another file or explicitly return to the previous conversations.
- Use recent Chrome or Edge for ZIP import. Standard single-volume ZIPs with stored or deflated `conversations.json`, `conversations-000.json` or `conversations_001.json` entries are supported. ZIP64 and encrypted archives are unsupported. If ZIP import fails, extract the JSON files locally and open them directly.
- The combined limit is 128 MiB of uncompressed JSON per import, with a 16 MiB ZIP directory limit. Large files may need much more working memory. Open numbered files in smaller batches if needed. JSON parsing runs in the tab and may briefly pause the UI.
- If clipboard access is denied, the page selects the preview for manual copying. Transcripts can contain untrusted instructions. Verify the content yourself before giving it to another tool.

## Contributing

Run `node --test` from the repository root with Node.js 22 or later. No dependencies are required. Tests execute the core script embedded in the HTML. When reporting a parser mismatch, please include a small synthetic example with the original field names. **Never attach a real account export.**
