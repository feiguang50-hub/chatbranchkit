# ChatBranchKit

Pick the answer you kept. Leave out the messages you wouldn’t share. Save that path through a ChatGPT or Claude conversation as Markdown.

**[Try the sample chats](https://feiguang50-hub.github.io/chatbranchkit/)** · [Download ChatBranchKit.html](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [简体中文](README.zh-CN.md) · [Sample files](examples/)

![Two answers to the same question. The highlighted reply stays in the transcript and the unchecked message is left out.](docs/preview.png)

## See what changes at a fork

Open the browser demo or the downloaded HTML. All three sample conversations are fictional. You can disconnect after opening the page.

1. In **The family photo archive**, switch between the two replies. The follow-up questions change with them.
2. Go back to the first reply. **Preview** should show the filenames, but the line about the phone number stays out.
3. Press `/` and search for `inventory`. A matching sentence appears under the title in the library. Hit Enter to open the other branch at that message.

When two replies start with the same sentence, the picker shows an excerpt near the first difference. For a long thread, click the branch count under the title to jump to the next fork. On a phone, use the menu to open the library and **Export** to review your selection.

## Open your own export

Get a copy from [ChatGPT](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) or [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data). Choose **Open export** or drop the ZIP onto the page. If you extracted numbered JSON files, select them together.

- **Choose messages.** Unchecked messages stay excluded when you switch paths or revisit a chat. Unseen messages in your own exports start selected. Select all affects only the displayed branch.
- **Hide text.** Enter one phrase per line, up to 1,800 characters total. Exact, case-sensitive matches become `[redacted]`. Overlapping matches are hidden together. Leading and trailing spaces are trimmed. The reader still shows the original. Check the preview for variant spellings and private details.
- **Copy or download.** A single part downloads as Markdown. Multiple parts download as a ZIP of numbered files. The preview shows exactly what goes into each part. Use the arrow keys to page through it.

You can paste the parts in order into a fresh conversation. This transfers text only. It cannot restore sidebar history or move model memory.

## What stays on the device

The web version loads one HTML file from GitHub Pages. The converter reads your files in the browser and sends no chat data to a server. There are no analytics, third-party scripts or chat database. **Get offline app** downloads the original HTML without your conversations. For an entirely offline session, download the file first and open it while disconnected.

Clearing the library or loading a new one drops your selections and masking rules. Downloads and clipboard history are outside the page’s control.

Only visible user and assistant text is included. Attachments, hidden messages, tool calls and system instructions are omitted. A message may already contain text from an attachment. The app warns about missing parents, skipped files and failed imports. Treat copied instructions as untrusted text.

<details>
<summary>Supported files and limits</summary>

- ChatGPT uses the parent links in `mapping` and prefers `current_node`. Claude uses `chat_messages` and `parent_message_uuid` when present. Linear histories preserve file order.
- Recent Chrome and Edge support standard single-volume ZIPs containing stored or deflated `conversations.json`, `conversations-000.json` or `conversations_001.json` files. For ZIP64 or encrypted archives, extract the JSON yourself.
- Each import accepts up to 128 MiB of uncompressed JSON and a 16 MiB ZIP directory. Large imports can pause the tab. Open fewer files at a time if needed.
- Choose a limit of 256 to 1,000,000 Unicode code points per part. Formatting counts toward the limit. Token counts vary by model. Long messages split at nearby lines or word boundaries when possible.

</details>

## Work on the converter

Open `index.html` from a checkout. There is no build step. Run `node --test` with Node.js 22 or newer. The tests load the bundled converter and exercise it against the [sample exports](examples/).

For parser bugs, replace personal details with a tiny fictional example that keeps the same field names. Please keep real account exports private.
