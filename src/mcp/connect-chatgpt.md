---
title: Connect ChatGPT
description: Add Relay in ChatGPT and choose which notes it can read or edit.
layout: doc.njk
permalink: /mcp/connect-chatgpt/
hideInlineToc: true
---

Connect Relay to ChatGPT so it can read and edit notes in the Shared Folders you choose.

## Quick start

<div id="add-relay-in-chatgpt"></div>

1. Open [Plugins in ChatGPT](https://chatgpt.com/plugins) on the web, select **+**, then select **Add custom MCP server**.
2. Enter `Relay.md` as the name and `https://mcp.relay.md/mcp` as the server URL, with **Authentication** set to **OAuth**.
3. Review the warning, select **I understand and want to continue**, then select **Create as a plugin**.
4. Select **Continue to Relay.md**, then sign in to Relay if prompted.
5. Keep **All my Relays** selected or [choose which folders ChatGPT can access](#allow-chatgpt-to-access-relay). Select **Allow access**, then ask ChatGPT to read a note with Relay.md selected.

<!-- [UNVERIFIED: Connect once with ChatGPT's default settings on production and confirm it reaches Connected.] -->
<!-- [UNVERIFIED: Confirm the Continue to Relay.md label the default OAuth fields and Relay consent screen, and whether ChatGPT requires a separate Install step.] -->

## Allow ChatGPT to access Relay

If Relay asks you to sign in, select a sign-in provider. You can also create a Relay account there.

To give ChatGPT access to eligible Shared Folders across your Relay Servers, including ones you join later, select **All my Relays**. To pick specific Relay Servers or Shared Folders and choose **Read only** or **Can edit** for each, select **Selected Relays and Shared Folders**. Select **Allow access** to return to ChatGPT.

## Check the connection

Start a chat and select Relay.md with `@`. [Ask ChatGPT to read a note you recognize](/mcp/#read-your-first-note), then compare its answer with the note in your Shared Folder.

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” [share a folder](/guides/share-a-folder/) and try again.

<!-- [UNVERIFIED: Confirm the no-editable-folder message and whether it also appears when choosing read-only access.] -->

## ChatGPT plans and workspace accounts

<span id="before-you-start"></span>

ChatGPT Business, Enterprise, and Edu support custom MCP servers with read and write tools. On Business, an admin or owner creates the plugin. On Enterprise or Edu, an admin, owner, or authorized member can connect it. On either plan, an admin or owner can publish it for the workspace. ChatGPT Pro supports custom MCP servers with read and fetch permissions. For plan and workspace requirements, see [OpenAI’s guide to connecting custom MCP servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

<!-- [UNVERIFIED: Check whether ChatGPT Pro can list and read Relay notes and which menus Pro uses.] -->

Add the server on ChatGPT web. You can add it directly from **Plugins** without turning on Developer Mode. OpenAI’s [custom MCP server setup](https://developers.openai.com/api/docs/guides/custom-mcp-server) shows the fields.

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

{% set currentRelayApp = "chatgpt" %}
{% include "relay-mcp-next-steps.njk" %}
