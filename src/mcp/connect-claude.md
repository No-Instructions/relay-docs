---
title: Connect Claude
description: Add Relay as a custom connector in Claude and choose which notes in your Relay Servers it can read.
layout: doc.njk
---

Connect Relay to Claude to share context between them. Claude can read from and write to the Relay Servers you select. The connector belongs to your Claude account, so you only need to add it once.

If you already added Relay, [check the connection](#check-the-connection).

## Use Relay in your Claude apps

Connect Relay once. It’s then available in every Claude app where you sign in with the same Claude account, including on your phone:

- [Claude chat at claude.ai](https://claude.ai/new).
- Claude chat in the Claude desktop app, on Mac, Windows, and Linux.
- Claude chat in Claude for iOS and Claude for Android.
- Claude Cowork at claude.ai, in the Claude desktop app, and in Claude for iOS and Claude for Android.
- Claude Code in the terminal.
- Claude Code in VS Code and in JetBrains IDEs.
- Claude Code in the Claude desktop app.
- [Claude Code at claude.ai](https://claude.ai/code).
- The **Code** tab in Claude for iOS and Claude for Android.

In each chat, if Relay is off, enable it under **+** → **Connectors**.

The same goes for ChatGPT. See [Connect ChatGPT](/mcp/connect-chatgpt/).

## Add Relay in the Claude iPhone app

On your iPhone, add Relay as a custom connector by URL, and on a computer you can also add it from Claude’s directory.

1. Tap the sidebar button in the top left of the Claude app, then tap your account at the bottom to open **Settings**.
2. Scroll down to **App**, tap **Connectors**, then tap **+** in the top right and choose **Add custom connector**.
3. Enter `Relay.md` in **Name** and `https://mcp.relay.md/mcp` in **MCP server URL**. Tap **Continue**.
4. Leave **Sign in now** and **Use Claude’s published identity** selected. Scroll to the bottom and tap **Add**.
5. When your iPhone asks to let Claude sign in, tap **Continue**. On Relay’s **Sign in** screen, tap **Sign in with Google**, **Sign in with Microsoft**, or **Sign in with GitHub**.
6. On Relay’s **Connect Claude** screen, choose **All my Relays** or **Selected Relays and Shared Folders**, then tap **Allow access**.
7. Back in **Connectors**, scroll down to **Relay.md**. Tap it to see the connector’s tools and the **Disconnect** option.

<style>.cgpt-clip{container:cgpt-clip / inline-size;margin-block:1.5rem}.cgpt-clip iframe{display:block;width:100%;aspect-ratio:8 / 5;border:0;border-radius:7px}@container cgpt-clip (width < 550px){.cgpt-clip iframe{aspect-ratio:4 / 5}}</style>
<figure class="cgpt-clip" id="claude-setup-demo"><iframe title="Adding Relay in Claude on the web: Plugins, Add custom connector, the name and server URL, the sign-in settings, then signing in to Relay and allowing access" src="/assets/relay-mcp/claude-add-connector-no-made-up-005b719b/index.html" loading="lazy"></iframe></figure>



## Add Relay in Claude

### 1. Open Plugins in Claude

Open [Plugins in Claude](https://claude.ai/plugins) in a browser. It’s also in the left sidebar, under **Plugins**.

### 2. Select Add, then Add custom connector

In the top right, select **Add** → **Add custom connector**.

{% set still = { name: 'claude-plugins-add-menu', alt: 'Claude’s Plugins page with the Add menu open. Add custom connector is the second item.', width: 545, overlays: [{ target: 'add', ring: true }, { target: 'add-custom-connector', ring: true }] } %}{% include 'ui-still.njk' %}

### 3. Fill in the dialog

Enter `Relay.md` as the **Name** and `https://mcp.relay.md/mcp` as the **MCP server URL**. Select **Continue**.

{% set still = { name: 'claude-add-custom-connector-filled', alt: 'Claude’s Add custom connector dialog with Relay.md in the name field and https://mcp.relay.md/mcp in the MCP server URL field. Continue is at the bottom right.', width: 577, overlays: [{ target: 'name', badge: 1, copy: 'Relay.md', label: 'Copy the name Relay.md' }, { target: 'url', badge: 2, copy: 'https://mcp.relay.md/mcp', label: 'Copy the MCP server URL https://mcp.relay.md/mcp' }, { target: 'continue', badge: 3, corner: true, ring: true }], caption: 'Select a numbered field here to copy its value, paste it into Claude, then select <strong>Continue</strong>.' } %}{% include 'ui-still.njk' %}

Claude checks the server for a moment, then shows its sign-in settings. **Sign in now** and **Use Claude’s published identity** are already selected and marked **Detected**. Leave them as they are, add no request headers, and select **Add** at the bottom.

{% set still = { name: 'claude-sign-in-settings', alt: 'Claude’s sign-in settings for the new connector. Sign in now and Use Claude’s published identity are selected and marked Detected. Add is at the bottom right.', width: 577, overlays: [{ target: 'add', badge: 4, corner: true, ring: true }], caption: 'Both choices are already selected and marked <strong>Detected</strong>. Leave them, then select <strong>Add</strong>. The dialog scrolls, so <strong>Add</strong> is at the bottom.' } %}{% include 'ui-still.njk' %}

### 4. Sign up or sign in to Relay

After you select **Add**, Claude takes you to Relay. If you’re not signed in to Relay yet, select Google, Microsoft, or GitHub. If you don’t have a Relay account, the same buttons create a free one. If you’re already signed in, Relay skips this step.

### 5. Choose what Claude can access

On Relay’s **Connect Claude** screen, keep **All my Relays** selected. That includes Relay Servers you join later. Claude can read notes across your Relay Servers and edit notes you have permission to edit.

{% set still = { name: 'relay-connect-claude-consent', alt: 'Relay’s Connect Claude screen with All my Relays selected and the Allow access button.', width: 704 } %}{% include 'ui-still.njk' %}

To limit Claude to particular Relay Servers or Shared Folders, or to read-only access, choose **Selected Relays and Shared Folders** instead. You can also change access later in [Connected apps](/console/change-assistant-access/).

### 6. Allow access

Select **Allow access**. Relay takes you back to Claude, which shows **Connected to Relay.md.** and lists Relay.md under **Active**.

{% set still = { name: 'claude-connected-to-relay', alt: 'Back in Claude: Relay.md listed under Active as a custom connector at mcp.relay.md, and a Connected to Relay.md message.', width: 830 } %}{% include 'ui-still.njk' %}

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

## Check the connection

In a Claude chat, open **+** → **Connectors** and enable **Relay.md**. Ask Claude to [read a note you recognize](/mcp/#read-your-first-note). If Claude asks for your approval before it uses a Relay tool, select **Allow once** or **Always allow**. Compare Claude’s answer with the file in your Shared Folder.

If claude.ai shows **Reconnect** after you approve access, see [Claude says Relay didn’t respond](/mcp/claude-says-relay-didnt-respond/).

### In the Claude desktop app

The steps are the same in the Claude desktop app, with two extra screens. After you select **Add**, your browser opens and asks **Finish connecting a connector?** Select **Continue connecting** to go on to Relay. After you select **Allow access**, the browser shows **Connected** and asks to open Claude. Select **Open Claude** to go back to the app, where Relay.md is listed.

### In Claude Code

Claude Code uses the same connector. In Claude Code, run `/mcp` and look for **claude.ai Relay.md** among the **claude.ai** connectors. If it’s missing, use `/status` to check which account is signed in: sessions that use an API key don’t inherit connectors from a Claude account. For more information, see [Use MCP servers from claude.ai](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai) in the Claude Code documentation.

{% set still = { name: 'claude-code-mcp-servers-relay', alt: 'Claude Code’s /mcp screen, Manage MCP servers, with one server under claude.ai: claude.ai Relay.md, connected, 4 tools.', width: 500, overlays: [{ target: 'relay-md-row', ring: true }] } %}{% include 'ui-still.njk' %}

## Workspace accounts

If your workspace manages connectors centrally, ask your workspace admin to add Relay under **Organization settings** → **Connectors**.

{% set currentRelayApp = "claude" %}
{% include "relay-mcp-next-steps.njk" %}

{% include "ui-still-copy-script.njk" %}
