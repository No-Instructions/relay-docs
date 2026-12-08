---
title: Connect Claude
description: Add Relay to Claude on your phone or computer and choose which notes Claude can read or edit.
layout: doc.njk
hideInlineToc: true
connectClaudeClips:
  phoneDirectory: {}
  computerDirectory:
    desktop:
      source: /assets/relay-mcp/relay-mcp-claude-add-from-directory-fb6dc6fd/index.html
      ratio: "700 / 437"
    phone:
      source: /assets/relay-mcp/relay-mcp-claude-add-from-directory-fb6dc6fd/index.html
      ratio: "360 / 450"
  iphoneCustom: {}
  macDirectory: {}
  computerCustom: {}
---

Connect Relay to Claude so Claude can read and edit notes in the Relay Servers and Shared Folders you choose.

{% from "responsive-clip.njk" import responsiveClipFigure %}

{{ responsiveClipFigure("claude-directory-quick-start-demo", connectClaudeClips.computerDirectory.desktop, connectClaudeClips.computerDirectory.phone, "Add Relay from Claude’s directory on a computer") }}

## Quick start

<span id="add-relay-in-claude"></span>

<span id="on-your-phone"></span><span id="add-relay-in-the-claude-iphone-app"></span>

### Add Relay in the Claude app on your phone

{{ responsiveClipFigure("claude-iphone-app-demo", connectClaudeClips.iphoneCustom.desktop, connectClaudeClips.iphoneCustom.phone, "Add Relay as a custom connector in the Claude iPhone app") }}

1. In the Claude app, open the sidebar and tap your account at the bottom to open **Settings**. Under **App**, tap **Connectors**.
2. Tap **+**, then **Add custom connector**.
3. Enter `Relay` in **Name** and `https://mcp.relay.md/mcp` in **MCP server URL**. Tap **Continue**. Leave **Sign in now** and **Use Claude’s published identity** selected, then scroll down and tap **Add**.
4. When your iPhone asks to let Claude sign in, tap **Continue**. Sign in to Relay, [choose what Claude can access](#allow-claude-to-access-relay), and tap **Allow access**. Back in **Connectors**, **Relay** appears with four tools.

<!-- [UNVERIFIED: Confirm the browser setup and in-app connector menus on Android.] -->

<!-- iPhone custom connector still slots. Use claude-iphone-connector-settings, claude-iphone-connector-menu, claude-iphone-connector-form, claude-iphone-connector-add, claude-iphone-connector-prompt, and claude-iphone-connector-details beside their matching steps. -->

<span id="add-relay-in-your-phone-s-browser"></span>

#### Optional: Add Relay in your phone’s browser

If you’re signed in to Claude in your phone’s browser, open **Plugins**, search for `relay.md`, and tap **Relay.md** by **Relay**. Tap **Add**, sign in to Relay, and tap **Allow access**. If the Relay.md listing link opens the Claude app, use **Settings** → **Connectors** to add Relay there. <!-- [UNVERIFIED: Confirm this link opens the listing in the phone's browser and not the Claude app.] -->

{{ responsiveClipFigure("claude-phone-browser-demo", connectClaudeClips.phoneDirectory.desktop, connectClaudeClips.phoneDirectory.phone, "Add Relay in a phone browser") }}

<!-- Phone directory still slots. Use claude-mobile-web-search, claude-mobile-web-listing, and claude-mobile-web-connectors for the browser route. -->

<span id="on-your-computer"></span><span id="use-claude-s-directory-in-your-browser"></span>

### Add Relay from Claude’s directory on your computer

1. Open the [Relay.md listing in Claude](https://claude.ai/plugins/id/plugin_01NpxobnmjWPjyA9Wf24uK6p) in your browser. To find it under **Plugins**, search for `relay.md` and select **Relay.md** by **Relay**. The listing shows **Move context**, and its description starts with “Move context into and out of Claude.”
2. Select **Add**.
3. If prompted, sign in to Relay. Select **Allow access**.
4. Back in Claude, select **Try in chat** and send the suggested prompt to ask what Relay can do.

<!-- Computer directory still slots. Use claude-directory-results and claude-directory-listing beside the matching steps. -->

## Allow Claude to access Relay

1. If Relay asks you to sign in, choose Google, Microsoft, or GitHub. If you don’t have a Relay account, select **Get started** to create one for free.
2. On Relay’s **Connect Claude** screen, leave **All my Relays** selected to give Claude access to every Shared Folder you can access, including in Relay Servers you join later. Claude can edit notes you have permission to edit. To limit access to specific Relay Servers or Shared Folders, or to make it read-only, choose **Selected Relays and Shared Folders**. You can change access later in [Connected apps](/console/change-assistant-access/).

   {% set still = { name: 'relay-connect-claude-consent', alt: 'Relay’s Connect Claude screen with All my Relays selected and the Allow access button.', width: 704 } %}{% include 'ui-still.njk' %}

3. Select **Allow access** to return to Claude.

<!-- Sign-in still slots. Use claude-mobile-web-signin or claude-iphone-connector-signin for the matching iPhone route. Use the restored consent still for the shared access step. -->

## Check the connection

After you allow access from the directory, the listing shows **Added** and the connector row shows **Connected**. When Claude reads a note with the directory connector, the chat shows **Using Relay.md, reading a page**.

To test with a note you know, open a Claude chat. If the connector is off, enable it under **+** → **Connectors**. <!-- [UNVERIFIED: Confirm the iPhone custom connector’s entry and controls in the chat connector menu.] --> Ask Claude to [read a note you recognize](/mcp/#read-your-first-note) and compare its answer with the note in your Shared Folder. If Claude asks for tool approval, select **Allow once** or **Always allow**.

<!-- Connection still slots. Use claude-mobile-web-added or claude-directory-connected for the listing, and claude-mobile-web-using or claude-directory-reading for the chat. -->

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

If Claude shows **Reconnect** after you approve access, see [Claude says Relay didn’t respond](/mcp/claude-says-relay-didnt-respond/).

If your browser shows **Couldn't connect** during setup from Claude for Mac, return to the **Relay.md** listing in the app. To try again, select **Connect** next to **Relay.md** under **Connectors**.

If Relay’s **Connect Claude** screen shows the wrong Relay account, don’t continue. Your account’s email is at the top right of that screen. Sign out at [Relay Console](https://console.relay.md/), then go back to the **Relay.md** listing and select **Connect** to start again with the right account.

## In the Claude desktop app

{{ responsiveClipFigure("claude-mac-app-demo", connectClaudeClips.macDirectory.desktop, connectClaudeClips.macDirectory.phone, "Add Relay from the directory in Claude for Mac") }}

If you added Relay in a browser, sign in to the Claude desktop app with the same Claude account. To add Relay from Claude for Mac, use the directory in the app.

1. In the sidebar, open **Plugins**. Search for Relay and select the connector named **Relay.md**. Its listing shows **By Relay · Move context**.
2. Select **Add** at the top. When Claude says **Finish connecting Relay.md in your browser**, [allow Claude to access Relay](#allow-claude-to-access-relay) in the browser.
3. On Claude’s **One last check** screen, select **Connect and open desktop app**. When your browser asks **Open Claude?**, select **Open Claude**.
4. Back in the app, look for **Added** at the top of the listing and **Connected** next to **Relay.md** under **Connectors**.

If you add Relay as a custom connector from the desktop app, select **Continue connecting** when your browser asks **Finish connecting a connector?** Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). When your browser shows **Connected**, select **Open Claude** to return to the app and find **Relay.md**.

## Use Relay in your Claude apps

Connect Relay once, then use it in these apps with the same Claude account.

- [Claude chat at claude.ai](https://claude.ai/new)
- Claude chat in the Claude desktop app on Mac, Windows, and Linux
- Claude chat in Claude for iOS and Claude for Android
- Claude Cowork at claude.ai, in the Claude desktop app, and in Claude for iOS and Claude for Android
- Claude Code in the terminal, in VS Code and JetBrains IDEs, and in the Claude desktop app
- [Claude Code at claude.ai](https://claude.ai/code)
- The **Code** tab in Claude for iOS and Claude for Android

To use the same notes in ChatGPT, see [Connect ChatGPT](/mcp/connect-chatgpt/).

## Add Relay as a custom connector on your computer

{{ responsiveClipFigure("claude-computer-custom-demo", connectClaudeClips.computerCustom.desktop, connectClaudeClips.computerCustom.phone, "Add Relay as a custom connector in Claude on a computer") }}

If you can’t find Relay in the directory, or your workspace allows custom connectors but blocks the listing, add Relay by URL.

1. Open Claude’s [Plugins page](https://claude.ai/plugins). In the top right, select **Add**, then **Add custom connector**.

   {% set still = { name: 'claude-plugins-add-menu', alt: 'Claude’s Plugins page with the Add menu open. Add custom connector is the second item.', width: 545, overlays: [{ target: 'add', ring: true }, { target: 'add-custom-connector', ring: true }] } %}{% include 'ui-still.njk' %}

2. In **Server URL**, enter `https://mcp.relay.md/mcp`, then select **Continue**.

   <!-- Refreshed still slots. Use claude-add-custom-connector-url and claude-add-custom-connector-filled for the URL-only form. -->

3. The settings screen fills in **Name** as `Relay.md`. Keep **Sign-in method** set to **OAuth**, marked **Detected**, and **OAuth client** set to **Claude’s OAuth client (CIMD)**. Select **Add**.

   <!-- Refreshed still slot. Use claude-add-custom-connector-settings for the OAuth settings. -->

4. Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). Claude returns to **Plugins** and shows **Connected to Relay.md.** Find **Relay.md** under **Your plugins**.

   <!-- Refreshed still slot. Use claude-connected-to-relay for the entry under Your plugins. -->

If Relay already works as a custom connector, you can keep using it. If you want to switch to the directory listing, remove the custom connector first so **Relay.md** appears in search.

## Claude plans and workspace accounts

You can add Relay from the directory on any Claude plan, including Free.

In a browser, the **Plugins** sidebar search for `relay.md` lists **Relay.md** as a **Connector** by **Relay**. On a computer, **See all results** shows its **Community** badge. The listing shows **By Relay · Move context**.

<span id="workspace-accounts"></span>

If your Claude workspace manages plugins centrally, ask an Owner or Primary Owner to make Relay available. If it manages connectors centrally, ask your workspace admin to add Relay under **Organization settings** → **Connectors**. Anthropic documents separate controls for [plugins](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page) and [connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities). <!-- [UNVERIFIED: Confirm which organization settings an owner needs for the Relay listing and what a member sees before and after approval.] -->

## In Claude Code

Sign in to Claude Code with the same Claude account and run `/mcp`. If you added the custom connector on your computer, look for **claude.ai Relay.md** among the **claude.ai** connectors. <!-- [UNVERIFIED: Confirm the group, name, and connection status that /mcp shows for the directory install.] --> <!-- [UNVERIFIED: Confirm how /mcp lists a custom connector added in the phone app.] -->

{% set still = { name: 'claude-code-mcp-servers-relay', alt: 'Claude Code’s /mcp screen, Manage MCP servers, with one server under claude.ai: claude.ai Relay.md, connected, 4 tools.', width: 500, overlays: [{ target: 'relay-md-row', ring: true }] } %}{% include 'ui-still.njk' %}

If Relay is missing, run `/status` to check which account you’re using. A session signed in with an API key doesn’t inherit connectors from your Claude account. For more information, see [Use MCP servers from claude.ai](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai).

{% set currentRelayApp = "claude" %}
{% include "relay-mcp-next-steps.njk" %}
