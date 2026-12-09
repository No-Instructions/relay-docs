---
title: Connect ChatGPT
description: Add Relay in ChatGPT and choose which notes it can read or edit.
layout: doc.njk
permalink: /mcp/connect-chatgpt/
hideInlineToc: true
---

Connect Relay to ChatGPT so it can read and edit notes in the Shared Folders you choose.

<span id="quick-start"></span>

## Connect Relay

<span id="add-relay-in-chatgpt"></span>

<span id="from-your-computer"></span>

### In your browser

Use ChatGPT on the web to add Relay.

1. Open [Plugins in ChatGPT](https://chatgpt.com/plugins), select **Add** (in the top right), then **Add custom MCP server**.
2. Type **Relay** in **Name**. Under **Connection**, paste <span class="inline-copy" data-copy-label="Copy the MCP server URL"><code>https://mcp.relay.md/mcp</code></span> into **Server URL**. Leave **Authentication** set to **OAuth**.
3. Review the warning, select **I understand and want to continue**, then select **Create as a plugin**.
4. Continue to Relay when prompted, then sign in to Relay if asked.
5. [Choose ChatGPT’s access level](#allow-chatgpt-to-access-relay). Select **Allow access**.

{# [UNVERIFIED: Confirm the continue button label when the plugin is named Relay, the default OAuth fields and Relay consent screen, and whether ChatGPT requires a separate Install step.] #}

<span id="from-your-phone"></span>

### In the ChatGPT mobile app

You can’t add Relay in the mobile app. [Add it in a browser on a computer](#in-your-browser), then use it on iOS or Android with the same account and workspace.

### From Codex

To add Relay in the Codex CLI, see [MCP server settings](/mcp/server-settings/).

## Allow ChatGPT to access Relay

If Relay asks you to sign in, select a sign-in provider. You can also create a Relay account there.

To give ChatGPT access to eligible Shared Folders across your Relay Servers, including ones you join later, select **All my Relays**. To pick specific Relay Servers or Shared Folders and choose **Read only** or **Can edit** for each, select **Selected Relays and Shared Folders**. Select **Allow access** to return to ChatGPT.

## Check the connection

Start a chat and select **Relay** with `@`. [Ask ChatGPT to read a note you recognize](/mcp/#read-your-first-note). If the answer matches the note in your Shared Folder, Relay is connected.

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

{# [UNVERIFIED: Confirm the no-editable-folder message and whether it also appears when choosing read-only access.] #}

For anything else, ask in [Relay’s Discord](https://discord.relay.md).

<span id="use-relay-in-your-chatgpt-apps"></span>

## Add once, use it in every ChatGPT app

Add Relay on the web, then use it in these apps with the same ChatGPT account and workspace.

- ChatGPT chat at [chatgpt.com](https://chatgpt.com/), in the desktop app for macOS and Windows, and in the mobile app for iOS and Android
- Codex in supported task views that offer **Sources** → **Use plugins**. For Codex in the terminal, [add Relay in the Codex CLI](#from-codex).

To select Relay in a chat, mention it with `@` or select it from the composer’s plugins menu. Availability depends on your plan and workspace. For details, see [Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt).

## ChatGPT plans and workspace accounts

<span id="before-you-start"></span>

ChatGPT Business, Enterprise, and Edu support custom MCP servers with read and write tools. On Business, an admin or owner creates the plugin. On Enterprise or Edu, an admin, owner, or authorized member can connect it. On Business, Enterprise, and Edu, an admin or owner can publish it for the workspace. ChatGPT Pro supports custom MCP servers with read and fetch permissions. For plan and workspace requirements, see [OpenAI’s guide to connecting custom MCP servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

{# [UNVERIFIED: Check whether ChatGPT Pro can list and read Relay notes and which menus Pro uses.] #}

{% set currentRelayApp = "chatgpt" %}
{% include "relay-mcp-next-steps.njk" %}
