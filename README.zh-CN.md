# ChatBranchKit

从 ChatGPT 或 Claude 的导出文件里选一条对话分支，保存为 Markdown。

[打开网页版](https://feiguang50-hub.github.io/chatbranchkit/) · [下载离线版](https://github.com/feiguang50-hub/chatbranchkit/releases/latest/download/ChatBranchKit.html) · [English](README.md)

[![左侧是关于 Git 提交记录的三条追问，右侧是所选分支的 Markdown](docs/preview-zh.png)](https://feiguang50-hub.github.io/chatbranchkit/)

在首页选「只看最近三次提交」，预览里的命令就会从 `git log --follow -- app.js` 变成 `git log -3 -- app.js`。点「编辑示例」可在这条分支上继续勾选消息。

## 导出对话

1. 把 [ChatGPT](https://help.openai.com/zh-hans-cn/articles/7260999-exporting-your-chatgpt-history-and-data) 或 [Claude](https://support.claude.com/en/articles/9450526-export-your-claude-data) 导出的 ZIP 拖到页面上。已经解压的多个对话 JSON 可以一起选。
2. 打开对话，在分叉处选择问题或回答，取消勾选不需要的消息。切换分支时会保留勾选状态。“全选”只影响当前分支。
3. 点“预览”核对内容，再保存 Markdown。超过每段字符上限时，程序会把各段按顺序编号，打包为 ZIP。切换分支后，预览会跳到分叉后第一条已勾选消息所在的段落。

按 `/` 可以搜索所有分支，按回车跳到第一个匹配项。手机上从左上角菜单搜索，点「导出」查看预览。

## 隐藏文字

每行填一项，合计最多 1,800 个字符，区分大小写。程序忽略每行首尾空格，将重叠的匹配合并为一处。预览、复制和下载的文本里，匹配内容会变成 `[redacted]`。阅读区仍显示原文。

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

## 本地测试

下载源码后直接打开 `index.html`。无需构建。使用 Node.js 22 或更高版本运行 `node --test`，测试直接读取页面内的转换代码和[示例文件](examples/)。

反馈格式问题时，请用保留字段结构的虚构数据替代私人记录。
