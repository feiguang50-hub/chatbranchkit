# ChatBranchKit

Save one branch of a ChatGPT or Claude conversation as Markdown.

[Open in browser](https://feiguang50-hub.github.io/chatbranchkit/) · [Download the offline version](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [简体中文](README.zh-CN.md)

[![Three follow-ups about Git history beside the Markdown for the selected branch](docs/preview.png)](https://feiguang50-hub.github.io/chatbranchkit/)

In the Git example, pick **Only the last three commits.** The preview replaces `git log --follow -- app.js` with `git log -3 -- app.js`. **Edit example** opens the same branch in the editor.

## Export a conversation

1. Drop a [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) or [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data) export ZIP onto the page. If you already extracted the numbered conversation JSON files, open them together.
2. Pick a chat. Select a question or reply at each fork. Uncheck any messages to leave out. Selections persist as you switch branches. **Select all** affects only the current branch.
3. Use **Preview** to check the Markdown, then save it. Conversations longer than the character limit download as a ZIP of numbered parts. When you switch branches, the preview jumps to the part containing the first selected message after the fork.

Press `/` to search across branches. Enter opens the first match. On a phone, use the top-left menu to search and **Export** to preview.

## Redact text

Enter one phrase per line, up to 1,800 characters in total. Matching is case-sensitive and ignores spaces around each entry. Overlapping hits merge. The preview, clipboard and download use `[redacted]` where the reader still shows the original text.

## Privacy and limits

The browser processes your files locally. For offline use, download `ChatBranchKit.html` and open it after disconnecting. Closing files or loading a new export clears selections and redaction rules. Downloads and clipboard contents remain on your device.

Only visible user and assistant text is exported. Attachments, tool calls, system instructions and hidden messages are omitted. Check the preview for sensitive text before sharing. Markdown cannot restore an account’s sidebar or model memory.

<details>
<summary>Supported files and limits</summary>

- ChatGPT uses the parent links in `mapping` and prefers `current_node`. Claude uses `chat_messages` and `parent_message_uuid` when present. Linear histories preserve file order.
- Recent Chrome and Edge support standard single-volume ZIPs containing stored or deflated `conversations.json`, `conversations-000.json` or `conversations_001.json` files. For ZIP64 or encrypted archives, extract the JSON yourself.
- Each import accepts up to 128 MiB of uncompressed JSON and a 16 MiB ZIP directory. Large imports can pause the tab. Open fewer files at a time if needed.
- Choose a limit of 256 to 1,000,000 Unicode code points per part. Formatting counts toward the limit. Token counts vary by model. Long messages split at nearby lines or word boundaries when possible.

</details>

## Local tests

Open `index.html` from a checkout. There is no build step. Run `node --test` with Node.js 22 or newer. The tests load the bundled converter and exercise it against the [sample exports](examples/).

When reporting parser bugs, use a small example with fictional data and the original field names.
