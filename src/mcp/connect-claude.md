---
title: Connect Claude
description: Add Relay from Claude’s directory and choose which notes in your Relay Servers Claude can read or edit.
layout: doc.njk
---

Connect Relay to Claude so Claude can read and edit notes in the Relay Servers and Shared Folders you choose.

If you already connected Relay, [check the connection](#check-the-connection).

## Use Relay in your Claude apps

Connect Relay once at claude.ai or in the Claude desktop app. Relay is available in these apps when you sign in with the same Claude account, including on your phone.

- [Claude chat at claude.ai](https://claude.ai/new).
- Claude chat in the Claude desktop app for Mac, Windows, and Linux (beta). [UNVERIFIED: Confirm Relay in desktop chat on Windows and Linux.]
- Claude chat in Claude for iOS and Claude for Android. [UNVERIFIED: Confirm Relay appears in a chat on each phone after setup on the web or desktop.]
- Claude Cowork at claude.ai, in the Claude desktop app for Mac, Windows, and Linux (beta), and in Claude for iOS and Claude for Android, if your plan includes Cowork on that device. [UNVERIFIED: Read a Relay note in Cowork on the web, on Mac, Windows, and Linux, and on both phones.]
- Claude Code in the terminal, in VS Code, and in JetBrains IDEs. [UNVERIFIED: Confirm the same Relay connection in VS Code and JetBrains.]
- Claude Code in the Claude desktop app for Mac, Windows, and Linux (beta), in local and SSH sessions. [UNVERIFIED: Confirm Relay in desktop Code on Mac, Windows, and Linux, in local and SSH sessions.]
- [Claude Code at claude.ai](https://claude.ai/code) and the **Code** tab in Claude for iOS and Claude for Android. [UNVERIFIED: Confirm Relay in a cloud session and a Remote Control session on the web and both phones.]
- Claude in Chrome when the side panel runs Cowork. [UNVERIFIED: Read a Relay note in the Cowork side panel.]
- Claude for Excel, Word, PowerPoint, and Outlook when you sign in with your Claude account and your organization enables Relay. [UNVERIFIED: Confirm the same Relay connection appears in all four Microsoft 365 add-ins.]

In each chat, if Relay is off, enable it under **+** → **Connectors**. Adding a custom connector from the phone app is in beta. On Claude’s Free plan, you can add one custom connector.

### Check for extra setup

- If you use Claude Code with an API key or through Amazon Bedrock, Google Vertex AI, or Microsoft Foundry, use the [direct setup command](/mcp/connect-claude-code/#add-relay-in-claude-code).
- If you use the Claude API or Claude Agent SDK with an API key, configure Relay separately in your integration.
- If you use Claude through a Team or Enterprise workspace, an owner may need to add or allow Relay before you connect. See [Workspace accounts](#workspace-accounts).

## Before you connect

To test the connection, have a note in a Shared Folder you can access. If you need a folder, create one in [Relay Console](https://console.relay.md/relays).

If you use a Team or Enterprise account, see [Workspace accounts](#workspace-accounts).

## Add Relay in Claude

1. Open [Claude’s directory](https://claude.ai/directory?q=relay.md) and select **Relay.md** by **Relay**, marked **Community**. You can also open the [Relay.md listing](https://claude.ai/plugins/id/plugin_01NpxobnmjWPjyA9Wf24uK6p) directly.
2. Add Relay from the listing and follow the prompts to connect it to your Relay account. [UNVERIFIED: Confirm the listing’s action, any confirmation dialogs, and which action opens Relay sign-in or consent.]
3. Follow [Allow Claude to access Relay](#allow-claude-to-access-relay).

[UNVERIFIED: Confirm whether a Free account can add the Relay directory listing.]

## Allow Claude to access Relay

[UNVERIFIED: Confirm that the directory flow uses the same Relay sign-in and consent screens as the custom connector, including the default access selection.]

1. If Relay asks you to sign in, select Google, Microsoft, or GitHub. If you don’t have a Relay account, the same buttons create a free one.
2. On Relay’s **Connect Claude** screen, choose the access you want to grant. **All my Relays** includes Relay Servers you join later. Claude can read notes across those servers and edit notes you have permission to edit. To limit Claude to particular Relay Servers or Shared Folders, or to grant read-only access, choose **Selected Relays and Shared Folders**. You can change access later in [Connected apps](/console/change-assistant-access/).
3. Select **Allow access** and return to Claude. [UNVERIFIED: Confirm where the directory flow returns you and what shows that Relay is connected.]

{% set still = { name: 'relay-connect-claude-consent', alt: 'Relay’s Connect Claude screen with All my Relays selected and the Allow access button.', width: 704 } %}{% include 'ui-still.njk' %}

## Check the connection

In a Claude chat, open **+** → **Connectors** and enable Relay if needed. Ask Claude to [read a note you recognize](/mcp/#read-your-first-note). If Claude asks for approval before using a Relay tool, approve the request. Compare Claude’s answer with the note in your Shared Folder. [UNVERIFIED: Confirm where Relay appears in chat after directory installation and what approval prompt, if any, the first read shows.]

### In the Claude desktop app

If you added Relay on the web, sign in to Claude Desktop with the same Claude account. To add it from the desktop app, open **Plugins** or **Customize** in the sidebar and find Relay in the directory. [UNVERIFIED: Confirm the desktop directory entry point, install actions, and any browser handoff and return prompts.]

### In Claude Code

Sign in to Claude Code with the same Claude account and run `/mcp` to look for Relay. If it’s missing, run `/status` to check which account you’re using. A session signed in with an API key doesn’t inherit connectors from your Claude account. See [Use MCP servers from claude.ai](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai). [UNVERIFIED: Confirm the group, name, and connection status that /mcp shows for the directory install.]

## Workspace accounts

If your Claude workspace manages plugins and connectors centrally, ask an Owner or Primary Owner to make Relay available. Anthropic documents separate controls for [plugins](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page) and [connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities). [UNVERIFIED: Confirm which organization settings an owner needs for the Relay listing and what a member sees before and after approval.]

## Add Relay as a custom connector

If you can’t find Relay in the directory, or your workspace allows custom connectors but blocks the directory listing, add Relay by URL.

1. Open Claude’s [Plugins page](https://claude.ai/plugins) and use **Add** to start adding a custom connector. [UNVERIFIED: Confirm the custom connector menu labels and any submenu.]
2. Enter `https://mcp.relay.md/mcp` in the URL field and proceed to the settings screen. [UNVERIFIED: Confirm the URL field and the button that opens settings.]
3. Enter `Relay.md` in **Name**. Keep **Sign-in method** set to **OAuth — Detected** and **OAuth client** set to **Claude’s OAuth client (CIMD)**. Submit the settings. [UNVERIFIED: Confirm whether Name is already filled in, the exact settings labels and defaults, and the submit button.]
4. Follow [Allow Claude to access Relay](#allow-claude-to-access-relay).

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

If Claude shows **Reconnect** after you approve access, see [Claude says Relay didn’t respond](/mcp/claude-says-relay-didnt-respond/).

If Relay already works as a custom connector, you can keep using it. [UNVERIFIED: Confirm whether adding the directory listing reuses the custom connector, prompts for a change, or creates another entry.]
