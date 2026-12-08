---
title: Connect Claude
description: Add Relay to Claude on your phone or computer and choose which notes Claude can read or edit.
layout: doc.njk
---

Connect Relay to Claude so Claude can read and edit notes in the Relay Servers and Shared Folders you choose.

If you already connected Relay, [check the connection](#check-the-connection).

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

## On your phone

Start in your phone’s browser. It takes fewer steps and you don’t have to type a connector name or server URL.

<!-- [UNVERIFIED: Confirm the browser setup and in-app connector menus on Android.] -->

### Add Relay in your phone’s browser

1. Open [claude.ai](https://claude.ai) in your phone’s browser and sign in to Claude. In the sidebar, tap **Plugins**.
2. Search for `relay.md` to narrow the results. Tap **Relay.md**, the **Connector** labeled **By Relay**. The listing shows **By Relay · Move context** and a **Community** badge.
3. Tap **Add**, then [allow Claude to access Relay](#allow-claude-to-access-relay).
4. Back on the listing, look for **Added** and **Connected to Relay.md.** To open a chat, tap **Try in chat**.

When you open the Claude iPhone app with the same Claude account, **Relay.md** appears under **Settings** → **Connectors** with four tools.

<!-- Direct listing to test on a phone: https://claude.ai/plugins/id/plugin_01NpxobnmjWPjyA9Wf24uK6p
[UNVERIFIED: Confirm this link opens the listing in the phone's browser and not the Claude app.] -->

### Add Relay in the Claude iPhone app

To start in the Claude app, add Relay as a custom connector.

1. Open the sidebar and tap your account at the bottom to open **Settings**.
2. Under **App**, tap **Connectors**. Tap **+** and choose **Add custom connector**.
3. Enter `Relay.md` in **Name** and `https://mcp.relay.md/mcp` in **MCP server URL**. Tap **Continue**.
4. Leave **Sign in now** and **Use Claude’s published identity** selected. Scroll to the bottom and tap **Add**.
5. When your iPhone asks to let Claude sign in, tap **Continue**, then [allow Claude to access Relay](#allow-claude-to-access-relay).
6. Back in **Connectors**, scroll to **Relay.md**. Tap it to see its tools and **Disconnect**.

## On your computer

<span id="add-relay-in-claude"></span>

1. Open the [Relay.md listing in Claude](https://claude.ai/plugins/id/plugin_01NpxobnmjWPjyA9Wf24uK6p). To find it from claude.ai, open **Plugins** in the sidebar, search for `relay.md`, and select **See all results**. Select the **Relay.md** connector labeled **By Relay** with the **Community** badge.
2. At the top of the listing, select **Add**, then [allow Claude to access Relay](#allow-claude-to-access-relay).
3. Back on the listing, look for **Added** at the top and **Connected** next to **Relay.md** under **Connectors**.

<!-- [UNVERIFIED: Confirm whether a Free account can add the Relay directory listing.] -->

## Allow Claude to access Relay

1. If Relay asks you to sign in, choose Google, Microsoft, or GitHub. If you don’t have a Relay account, select **Get started** to create one for free.
2. On Relay’s **Connect Claude** screen, leave **All my Relays** selected to give Claude access to every Shared Folder you can access, including in Relay Servers you join later. Claude can edit notes you have permission to edit. To limit access to specific Relay Servers or Shared Folders, or to make it read-only, choose **Selected Relays and Shared Folders**. You can change access later in [Connected apps](/console/change-assistant-access/).
3. Select **Allow access** to return to Claude.

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

## Check the connection

To try Relay from its directory listing, select **Try in chat** and send the prompt Claude opens. When Claude reads a note through Relay, the chat shows **Using Relay.md, reading a page**.

To test with a note you know, open a Claude chat. If Relay is off, enable **Relay.md** under **+** → **Connectors**. Ask Claude to [read a note you recognize](/mcp/#read-your-first-note) and compare its answer with the note in your Shared Folder. If Claude asks for tool approval, select **Allow once** or **Always allow**.

If Claude shows **Reconnect** after you approve access, see [Claude says Relay didn’t respond](/mcp/claude-says-relay-didnt-respond/).

If your browser shows **Couldn't connect** during setup from Claude for Mac, return to the **Relay.md** listing in the app. To try again, select **Connect** next to **Relay.md** under **Connectors**.

If Relay’s **Connect Claude** screen shows the wrong Relay account, don’t continue. Your account’s email is at the top right of that screen. Sign out at [Relay Console](https://console.relay.md/), then go back to the **Relay.md** listing and select **Connect** to start again with the right account.

## In the Claude desktop app

If you added Relay in a browser, sign in to the Claude desktop app with the same Claude account. To add Relay from Claude for Mac, use the directory in the app.

1. In the sidebar, open **Plugins**. Search for Relay and select the connector named **Relay.md**. Its listing shows **By Relay · Move context**.
2. Select **Add** at the top. When Claude says **Finish connecting Relay.md in your browser**, [allow Claude to access Relay](#allow-claude-to-access-relay) in the browser.
3. On Claude’s **One last check** screen, select **Connect and open desktop app**. When your browser asks **Open Claude?**, select **Open Claude**.
4. Back in the app, look for **Added** at the top of the listing and **Connected** next to **Relay.md** under **Connectors**.

If you add Relay as a custom connector from the desktop app, select **Continue connecting** when your browser asks **Finish connecting a connector?** Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). When your browser shows **Connected**, select **Open Claude** to return to the app and find **Relay.md**.

## In Claude Code

Sign in to Claude Code with the same Claude account and run `/mcp`. If you used the custom connector, look for **claude.ai Relay.md** among the **claude.ai** connectors. <!-- [UNVERIFIED: Confirm the group, name, and connection status that /mcp shows for the directory install.] -->

If Relay is missing, run `/status` to check which account you’re using. A session signed in with an API key doesn’t inherit connectors from your Claude account. For more information, see [Use MCP servers from claude.ai](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai).

## Workspace accounts

If your Claude workspace manages plugins centrally, ask an Owner or Primary Owner to make Relay available. If it manages connectors centrally, ask your workspace admin to add Relay under **Organization settings** → **Connectors**. Anthropic documents separate controls for [plugins](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page) and [connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities). <!-- [UNVERIFIED: Confirm which organization settings an owner needs for the Relay listing and what a member sees before and after approval.] -->

## Add Relay as a custom connector on your computer

If you can’t find Relay in the directory, or your workspace allows custom connectors but blocks the listing, add Relay by URL.

1. Open Claude’s [Plugins page](https://claude.ai/plugins). In the top right, select **Add** → **Add custom connector**. <!-- [UNVERIFIED: Confirm the custom connector menu labels and any submenu.] -->
2. Enter `https://mcp.relay.md/mcp` in **Server URL** and select **Continue**. <!-- [UNVERIFIED: Confirm the URL field and the button that opens settings.] -->
3. On the settings screen, leave **Name** set to `Relay.md`, **Sign-in method** set to **OAuth** (**Detected**), and **OAuth client** set to **Claude’s OAuth client (CIMD)**. Select **Add**. <!-- [UNVERIFIED: Confirm whether Name is already filled in, the exact settings labels and defaults, and the submit button.] -->
4. Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). Back in **Plugins**, look for **Connected to Relay.md.** and **Relay.md** under **Your plugins**.

If Relay already works as a custom connector, you can keep using it. If you want to switch to the directory listing, remove the custom connector first so **Relay.md** appears in search. <!-- [UNVERIFIED: Confirm whether adding the directory listing reuses the custom connector, prompts for a change, or creates another entry.] -->

{% set currentRelayApp = "claude" %}
{% include "relay-mcp-next-steps.njk" %}
