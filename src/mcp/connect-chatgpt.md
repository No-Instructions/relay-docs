---
title: Connect ChatGPT
description: Add Relay in ChatGPT and choose which notes it can read or edit.
layout: doc.njk
permalink: /mcp/connect-chatgpt/
---

<!-- [UNVERIFIED: Connect once with ChatGPT's default settings on production and confirm it reaches Connected.] -->

Connect Relay to ChatGPT so it can work with the notes in your Shared Folders. You choose which folders it can read or edit.

## Use Relay in your ChatGPT apps

Add Relay on the web, then use it in these apps with the same ChatGPT account and workspace.

- [ChatGPT on the web](https://chatgpt.com/)
- ChatGPT for macOS
- ChatGPT for Windows
- ChatGPT for iOS
- ChatGPT for Android
- Codex task views that offer **Sources** → **Use plugins**

To select Relay in a chat, mention it with `@` or select it from the composer’s plugins menu. Availability depends on your plan and workspace. For details, see [Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt).

The same goes for Claude. See [Connect Claude](/mcp/connect-claude/).

## Before you start

ChatGPT Business, Enterprise, and Edu support custom MCP servers with read and write tools. On Business, an admin or owner creates the plugin. On Enterprise or Edu, an admin, owner, or authorized member can connect it. On either plan, an admin or owner can publish it for the workspace. ChatGPT Pro supports custom MCP servers with read and fetch permissions. For plan and workspace requirements, see [OpenAI’s guide to connecting custom MCP servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

<!-- [UNVERIFIED: Check whether ChatGPT Pro can list and read Relay notes and which menus Pro uses.] -->

Add the server on ChatGPT web. You can add it directly from **Plugins** without turning on Developer Mode. OpenAI’s [custom MCP server setup](https://developers.openai.com/api/docs/guides/custom-mcp-server) shows the fields.

## Add Relay in ChatGPT

1. Open [Plugins in ChatGPT](https://chatgpt.com/plugins). Select the plus button, then **Add custom MCP server**.
2. Enter `Relay.md` as the name. Under **Connection**, enter `https://mcp.relay.md/mcp` and set **Authentication** to **OAuth**.
3. Review the warning, select **I understand and want to continue**, then select **Create as a plugin**.
4. Select **Continue to Relay.md** to open Relay. If Relay asks you to sign in, select a sign-in provider. You can also create a Relay account there.
5. To give ChatGPT access to eligible Shared Folders across your Relay Servers, including ones you join later, select **All my Relays**. To pick specific Relay Servers or Shared Folders and choose **Read only** or **Can edit** for each, select **Selected Relays and Shared Folders**.
6. Select **Allow access** to return to ChatGPT.

<!-- [UNVERIFIED: Confirm the Continue to Relay.md label the default OAuth fields and Relay consent screen, and whether ChatGPT requires a separate Install step.] -->

If Relay says “You need a Shared Folder you can edit,” [share a folder](/guides/share-a-folder/) and try again.

<!-- [UNVERIFIED: Confirm the no-editable-folder message and whether it also appears when choosing read-only access.] -->

## Check the connection

Start a chat and select Relay.md with `@`. [Ask ChatGPT to read a note you recognize](/mcp/#read-your-first-note), then compare its answer with the note in your Shared Folder.

{% set currentRelayApp = "chatgpt" %}
{% include "relay-mcp-next-steps.njk" %}
