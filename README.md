# ChatBranchKit

Choose one branch of a ChatGPT or Claude conversation. Leave out private messages, then save a single offline HTML file or Markdown.

[Open in browser](https://feiguang50-hub.github.io/chatbranchkit/) · [Try redaction](https://feiguang50-hub.github.io/chatbranchkit/#photos) · [Download the offline version](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [简体中文](README.zh-CN.md)

[![Three follow-ups about Git history beside a preview of the selected conversation](docs/preview.png)](https://feiguang50-hub.github.io/chatbranchkit/)

In the [photo example](https://feiguang50-hub.github.io/chatbranchkit/#photos), check **Hide detected emails**. The request and the reply both contain an email address. Open **Preview** to see what a recipient gets.

## Export a conversation

1. Drop a [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) or [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data) export ZIP onto the page. If you already extracted the numbered conversation JSON files, open them together.
2. Pick a chat. Select a question or reply at each fork. Uncheck any messages to leave out. Selections persist as you switch branches. **Select all** affects only the current branch.
3. Choose **Reader** to save one HTML file, or **Markdown** for plain source. Open **Preview** before sending. **Print / PDF** in Reader prints the selected messages, without the editor or other branches.

Reader displays basic headings, tables, emphasis and code. The file contains no scripts, remote images, active links, title from your archive or conversation date. You can open it without ChatBranchKit. Check your print dialog for browser-added headers and footers.

Markdown quotes message text as indented code. If the branch exceeds the part size, you get a ZIP of numbered Markdown files. Switching branches brings the first included message after the fork into view.

Shift-click a checkbox to select or clear a range. Press `/` to search across branches. Enter opens the first match. On a phone, use the top-left menu to search and **Export** to preview.

## Redact text

Select a phrase in a message and use **Redact this text**, or type it under **Redact text**. The email checkbox matches common addresses in the selected messages. It can miss unusual addresses. After hiding emails, use **Find @** in the preview to visit any remaining @ or ＠ signs, including in other Markdown parts. Review names, phone numbers and other personal details before sharing.

Enter one phrase per line, up to 1,800 characters in total. Matching is case-sensitive and ignores spaces around each entry. Overlapping hits merge. The preview, clipboard and download use `[redacted]` where the reader still shows the original text.

## Privacy and limits

The browser processes your files locally. Only the export is redacted, so share the saved file and keep the original editor private. For offline use, download `ChatBranchKit.html` and open it after disconnecting. Closing files or loading a new export clears selections and redaction rules. Downloads and clipboard contents remain on your device.

Only visible user and assistant text is exported. Attachments, tool calls, system instructions and hidden messages are omitted. Check the preview for sensitive text before sharing. Markdown cannot restore an account’s sidebar or model memory.

<details>
<summary>Supported files and limits</summary>

- ChatGPT uses the parent links in `mapping` and prefers `current_node`. Claude uses `chat_messages` and `parent_message_uuid` when present. Linear histories preserve file order.
- Recent Chrome and Edge support standard single-volume ZIPs containing stored or deflated `conversations.json`, `conversations-000.json` or `conversations_001.json` files. For ZIP64 or encrypted archives, extract the JSON yourself.
- Each import accepts up to 128 MiB of uncompressed JSON and a 16 MiB ZIP directory. Large imports can pause the tab. Open fewer files at a time if needed.
- Choose a limit of 256 to 1,000,000 Unicode code points per part. Formatting counts toward the limit. Token counts vary by model. Long messages split at nearby lines or word boundaries when possible.

</details>

## Local development and tests

End users can open `index.html` directly from a checkout with no build step. Source files live under `src/` (`template.html`, `styles/`, `core.js`, `app.js`) and assemble into `index.html` via `scripts/build.mjs` (zero dependencies).

After editing files in `src/`, rebuild and verify with Node.js 22 or newer:

```sh
node scripts/build.mjs
node scripts/build.mjs --check && node --test
```

The tests load the bundled converter from `index.html` and exercise it against the [sample exports](examples/).

When reporting parser bugs, use a small example with fictional data and the original field names.
