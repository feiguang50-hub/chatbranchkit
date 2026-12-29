# ChatBranchKit

从 ChatGPT 或 Claude 里选一条对话分支，去掉不想分享的消息，存成一个能离线打开的网页或 Markdown。

[打开网页版](https://feiguang50-hub.github.io/chatbranchkit/) · [试试隐藏邮箱](https://feiguang50-hub.github.io/chatbranchkit/#photos) · [下载离线版](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [English](README.md)

[![左侧是关于 Git 提交记录的三条追问，右侧是所选分支的阅读版预览](docs/preview-zh.png)](https://feiguang50-hub.github.io/chatbranchkit/)

打开[分享照片示例](https://feiguang50-hub.github.io/chatbranchkit/#photos)，勾选「隐藏识别到的邮箱」。问题和回答里各有一个邮箱，点「预览」就能看到对方收到的内容。

## 导出对话

1. 把 [ChatGPT](https://help.openai.com/zh-hans-cn/articles/7260999-exporting-your-chatgpt-history-and-data) 或 [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data) 导出的 ZIP 拖到页面上。已经解压的多个对话 JSON 可以一起选。
2. 打开对话，在分叉处选择问题或回答，取消勾选不需要的消息。切换分支时会保留勾选状态。“全选”只影响当前分支。
3. 选「阅读版」保存一份 HTML，或选「Markdown」保留原始文本格式。发送前点「预览」核对。阅读版预览里的「打印 / PDF」只打印所选消息，不含编辑区或其他分支。

阅读版支持常见标题、表格、粗体和代码块，不保留原会话标题和日期。文件里没有脚本，不会加载外部图片，链接按文字显示。收件人用浏览器就能打开。打印时可在系统对话框里关闭浏览器附加的页眉页脚。

Markdown 把消息正文放在缩进代码块里。超过每段字符上限时，程序会把各段按顺序编号，打包成 ZIP。切换分支后，预览会跳到分叉后第一条已勾选消息所在的位置。

按住 Shift 点复选框可以一次勾选或取消一段消息。按 `/` 可以搜索所有分支，按回车跳到第一个匹配项。手机上从左上角菜单搜索，点「导出」查看预览。

## 隐藏文字

可以直接选中消息里的一段文字，点「隐藏这段文字」，也可以在「隐藏文字」里手动输入。邮箱选项会识别所选消息里的常见邮箱地址，特殊写法可能漏掉。勾选后，如果预览里还有 @ 或 ＠，可以点「定位 @」逐个检查，也能跨 Markdown 分段查找。姓名、手机号等信息请在分享前另行核对。

每行填一项，合计最多 1,800 个字符，区分大小写。程序忽略每行首尾空格，将重叠的匹配合并为一处。预览、复制和下载的文本里，匹配内容会变成 `[redacted]`。编辑区仍显示原文，分享时请发送导出的文件。

## 隐私和限制

文件在浏览器内处理，不上传对话。要全程离线，请先下载 `ChatBranchKit.html`，断网后用浏览器打开。关闭文件或重新导入会清空选择和隐藏词，不影响已下载的文件或剪贴板。

只导出用户和助手的可见文字。附件、工具调用、系统指令和隐藏消息会略过。正文中可能仍有私人信息，请在分享前检查预览。Markdown 无法恢复聊天侧栏或模型记忆。

<details>
<summary>文件格式和大小上限</summary>

- ChatGPT 按 `mapping` 中的父节点关系还原对话，优先显示 `current_node` 所在的分支。Claude 读取 `chat_messages` 和 `parent_message_uuid`。早期没有父节点的记录按文件顺序读取。
- 建议使用新版 Chrome 或 Edge。支持普通单卷 ZIP，内部文件名可以是 `conversations.json`、`conversations-000.json` 或 `conversations_001.json`。压缩方式为存储或 Deflate。ZIP64 或加密包请先解压再打开 JSON。
- 每次导入的 JSON 解压后总计不超过 128 MiB，ZIP 中央目录不超过 16 MiB。大文件可能让页面短暂停顿，可以分批打开。
- 每段上限可设为 256 至 1,000,000 个 Unicode 码点，包括标题、缩进和换行。字符数和模型的 token 数不同。过长的单条消息会尽量在换行或词语边界处拆分。

</details>

## 本地开发与测试

直接使用时，下载源码后打开 `index.html` 即可，无需构建。源码拆分为 `src/` 目录（`template.html`、`styles/`、`core.js`、`app.js`），通过零依赖脚本 `scripts/build.mjs` 合成单文件 `index.html`。

修改 `src/` 后，使用 Node.js 22 或更高版本重建并校验：

```sh
node scripts/build.mjs
node scripts/build.mjs --check && node --test
```

测试直接读取 `index.html` 内的转换代码和[示例文件](examples/)。

反馈格式问题时，请用保留字段结构的虚构数据替代私人记录。
