---
title: Connect Claude
description: Add Relay to Claude in your browser or in the Claude mobile app, and choose which notes Claude can read or edit.
layout: doc.njk
hideInlineToc: true
connectClaudeClips:
  computerDirectory:
    desktop:
      source: /assets/relay-mcp/relay-mcp-claude-add-from-directory-d9535b4b/index.html
      ratio: "700 / 437"
    phone:
      source: /assets/relay-mcp/relay-mcp-claude-add-from-directory-d9535b4b/index.html
      ratio: "360 / 450"
  iphoneCustom: {}
  macDirectory: {}
  computerCustom: {}
---

Connect Relay to Claude so Claude can read and edit notes in the Relay Servers and Shared Folders you choose.

Using Obsidian? [Try Claude with one folder from your vault](/mcp/obsidian/) and check what it can read before you allow edits.

{% from "responsive-clip.njk" import responsiveClipFigure %}

{{ responsiveClipFigure("claude-directory-quick-start-demo", connectClaudeClips.computerDirectory.desktop, connectClaudeClips.computerDirectory.phone, "Add Relay from Claude’s directory on a computer") }}

<span id="quick-start"></span>

<span id="add-relay-in-claude"></span>

## Connect Relay

<span id="on-your-computer"></span><span id="use-claude-s-directory-in-your-browser"></span>

### In your browser

Works at claude.ai on a computer or a phone.

1. Open the [Relay.md listing in Claude.ai](https://claude.ai/plugins/id/plugin_01NpxobnmjWPjyA9Wf24uK6p).
2. Select **Add** (in the top right).
3. If prompted, sign in to Relay. [Choose Claude’s access level](#allow-claude-to-access-relay). Select **Allow access**.
4. Back in Claude, select **Try in chat**.

If the link opens the Claude app on your phone, use the [mobile app steps](#on-your-phone) below.

{# Computer directory still slots. Use claude-directory-results and claude-directory-listing beside the matching steps. #}

<details class="doc-disclosure" id="in-the-claude-desktop-app">
<summary>Add from the Claude desktop app instead</summary>

{{ responsiveClipFigure("claude-mac-app-demo", connectClaudeClips.macDirectory.desktop, connectClaudeClips.macDirectory.phone, "Add Relay from the directory in Claude for Mac") }}

1. In the desktop app, open **Plugins** from the left sidebar, search for `relay.md`, and select **Relay.md** by **Relay**.
2. Select **Add**. Claude says **Finish connecting Relay.md in your browser** and opens your browser.
3. In the browser, sign in to Relay if prompted, [choose Claude’s access level](#allow-claude-to-access-relay), and select **Allow access**.
4. On Claude’s **One last check** screen, select **Connect and open desktop app**. When your browser asks **Open Claude?**, select **Open Claude**.

Back in the app, **Relay.md** shows **Connected**.

</details>

<span id="on-your-phone"></span><span id="add-relay-in-the-claude-iphone-app"></span>

### In the Claude mobile app

Use the link in step 1 on iPhone or Android. If it doesn’t open Claude, use the steps under “If the link doesn’t open Claude”.

{{ responsiveClipFigure("claude-iphone-app-demo", connectClaudeClips.iphoneCustom.desktop, connectClaudeClips.iphoneCustom.phone, "Add Relay as a custom connector in the Claude iPhone app") }}

1. On your phone, open [Add Relay in the Claude app](claude://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Relay&connectorUrl=https%3A%2F%2Fmcp.relay.md%2Fmcp). Claude opens **Add custom connector** with Relay filled in. Claude shows a notice that an external link suggested the connector.
2. Check that the form shows **Relay** and `https://mcp.relay.md/mcp`, then tap **Continue**, then **Add**.
3. Sign in to Relay, [choose what Claude can access](#allow-claude-to-access-relay), and tap **Allow access**. **Relay** then appears under **Connectors**.

   {% set still = { name: 'claude-ios-connectors-relay', alt: 'Relay listed under Connectors in the Claude app.', width: 360, fullWidthOnPhone: true, overlays: [{ target: 'relay-row', ring: true }] } %}{% include 'ui-still.njk' %}

<span id="on-android-or-if-the-link-doesnt-open-claude"></span>

#### If the link doesn’t open Claude

1. In the Claude app, open the sidebar and tap your account at the bottom to open **Settings**. Under **App**, tap **Connectors**.
2. In the top right, tap **+**, then **Add custom connector**.
3. Type **Relay** in **Name**, and paste <span class="inline-copy" data-copy-label="Copy the MCP server URL"><code>https://mcp.relay.md/mcp</code></span> into **MCP server URL**. Tap **Continue**, then **Add**.

   {% set still = { name: 'claude-ios-add-custom-connector-filled', alt: 'The Add custom connector form with Relay in Name and the MCP server URL filled in. Continue is below the fields.', width: 360, fullWidthOnPhone: true, overlays: [{ target: 'name', badge: 1, ring: true }, { target: 'url', badge: 2, copy: 'https://mcp.relay.md/mcp', label: 'Copy the MCP server URL from the form' }, { target: 'continue', badge: 3, ring: true }] } %}{% include 'ui-still.njk' %}

   {% set still = { name: 'claude-ios-sign-in-settings-add', alt: 'The custom connector settings with the Add button at the bottom.', width: 360, fullWidthOnPhone: true, overlays: [{ target: 'add', ring: true }] } %}{% include 'ui-still.njk' %}

4. If your phone asks to let Claude sign in, tap **Continue**. Sign in to Relay, [choose what Claude can access](#allow-claude-to-access-relay), and tap **Allow access**. **Relay** then appears under **Connectors**.

   {% set still = { name: 'claude-ios-connectors-relay', alt: 'Relay listed under Connectors in the Claude app.', width: 360, fullWidthOnPhone: true, overlays: [{ target: 'relay-row', ring: true }] } %}{% include 'ui-still.njk' %}

If you’ve already used your one free custom connector, you can still [add Relay as a plugin from the browser](#on-your-computer) instead.

{# [UNVERIFIED: Confirm the light-theme iPhone stills against the app. The setup recording shows dark mode.] #}

<span id="in-claude-code"></span>

### From Claude Code

To add Relay in Claude Code, paste this request into Claude Code on Mac, Windows, or Linux:

```text
Add the Relay MCP server and sign me in. Run `claude mcp add -s user --transport http relay https://mcp.relay.md/mcp`. Then run the sign-in in the background and give me the sign-in link it prints: on macOS `script -q /dev/null claude mcp login relay`, on Linux `script -qec "claude mcp login relay" /dev/null`.
```

Relay opens in your browser. Sign in, choose what Claude Code can access, and select **Allow access**. Then exit with `/exit` and run `claude --continue` in the same folder. For scopes and checks, see [Connect Claude Code](/mcp/connect-claude-code/).

If you already added Relay in Claude, Claude Code signed in with the same Claude account has it too. Run `/mcp` and look for **claude.ai Relay.md** among the **claude.ai** connectors. {# [UNVERIFIED: Confirm the group, name, and connection status that /mcp shows for the directory install.] #} {# [UNVERIFIED: Confirm how /mcp lists a custom connector added in the phone app.] #}

{% set still = { name: 'claude-code-mcp-servers-relay', alt: 'Claude Code’s /mcp screen, Manage MCP servers, with one server under claude.ai: claude.ai Relay.md, connected, 4 tools.', width: 500, overlays: [{ target: 'relay-md-row', ring: true }] } %}{% include 'ui-still.njk' %}

If Relay is missing, run `/status` to check which account you’re using. A session signed in with an API key doesn’t inherit connectors from your Claude account. For more information, see [Use MCP servers from claude.ai](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai).

<span id="add-relay-as-a-custom-connector-on-your-computer"></span>

### As a custom connector

{{ responsiveClipFigure("claude-computer-custom-demo", connectClaudeClips.computerCustom.desktop, connectClaudeClips.computerCustom.phone, "Add Relay as a custom connector in Claude on a computer") }}

If you can’t add Relay from the directory, for example because you’re in the Claude mobile app, add it as a custom connector. For the mobile app, see [In the Claude mobile app](#on-your-phone). On a computer, use these steps.

1. Open Claude’s [Plugins page](https://claude.ai/plugins). In the top right, select **Add**, then **Add custom connector**.

   {% set still = { name: 'claude-plugins-add-menu', alt: 'Claude’s Plugins page with the Add menu open. Add custom connector is the second item.', width: 545, overlays: [{ target: 'add', ring: true }, { target: 'add-custom-connector', ring: true }] } %}{% include 'ui-still.njk' %}

2. In **Server URL**, enter `https://mcp.relay.md/mcp`, then select **Continue**.

   {# Refreshed still slots. Use claude-add-custom-connector-url and claude-add-custom-connector-filled for the URL-only form. #}

3. Keep **Sign-in method** set to **OAuth**, marked **Detected**, and **OAuth client** set to **Claude’s OAuth client (CIMD)**. Select **Add**.

   {# Refreshed still slot. Use claude-add-custom-connector-settings for the OAuth settings. #}

4. Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). Find **Relay.md** under **Your plugins**.

If you add Relay as a custom connector from the desktop app, select **Continue connecting** when your browser asks **Finish connecting a connector?** Follow [Allow Claude to access Relay](#allow-claude-to-access-relay). When your browser shows **Connected**, select **Open Claude** to return to the app and find **Relay.md**.

If Relay already works as a custom connector, you can keep using it. If you want to switch to the directory listing, remove the custom connector first so **Relay.md** appears in search.

## Allow Claude to access Relay

1. If Relay asks you to sign in, choose Google, Microsoft, or GitHub. If you don’t have a Relay account, select **Get started** to create one for free.
2. On Relay’s **Connect Claude** screen, **All my Relays** is selected by default. This gives Claude access to every Shared Folder you can access on Relay Cloud, including on servers you join later. Claude can edit notes you have permission to edit. To [limit Claude to one folder](/mcp/obsidian/#give-your-assistant-read-only-access) or choose read-only access, select **Selected Relays and Shared Folders**. You can change access later in [Connected apps](/console/change-assistant-access/).

   {% set still = { name: 'relay-connect-claude-consent', alt: 'Relay’s Connect Claude screen with All my Relays selected and the Allow access button.', width: 704 } %}{% include 'ui-still.njk' %}

3. Select **Allow access** to return to Claude.

{# Use claude-iphone-connector-signin for the iPhone sign-in step and the restored consent still for shared access. #}

## Check the connection

To test with a note you know, open a Claude chat. If the connector is off, enable it under **+** → **Connectors**. {# [UNVERIFIED: Confirm the iPhone custom connector’s entry and controls in the chat connector menu.] #} Ask Claude to [read a note you recognize](/mcp/#read-your-first-note) and compare its answer with the note in your Shared Folder. If Claude asks for tool approval, select **Allow once** or **Always allow**.

{# Connection still slots. Use claude-directory-connected for the listing and claude-directory-reading for the chat. #}

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

For anything else, ask in [Relay’s Discord](https://discord.relay.md).

<span id="use-relay-in-your-claude-apps"></span>

## Add once, use it in every Claude app

Connect Relay once, then use it in these apps with the same Claude account.

- Claude chat at [claude.ai](https://claude.ai/new), in the Claude desktop app on Mac, Windows, and Linux, and in Claude for iOS and Claude for Android
- Claude Cowork at claude.ai, in the Claude desktop app, and in Claude for iOS and Claude for Android
- Claude Code in the terminal, in VS Code and JetBrains IDEs, in the Claude desktop app, at [claude.ai](https://claude.ai/code), and in Claude for iOS and Claude for Android

To use the same notes in ChatGPT, see [Connect ChatGPT](/mcp/connect-chatgpt/).

## Claude plans and workspace accounts

In a browser, you can add Relay from the directory on any Claude plan, including Free. In the Claude mobile app, you add it as a custom connector instead (see [In the Claude mobile app](#on-your-phone)), and on Claude Free you can have only one custom connector.

<span id="workspace-accounts"></span>

If your Claude workspace manages plugins centrally, ask an Owner or Primary Owner to make Relay available. If it manages connectors centrally, ask your workspace admin to add Relay under **Organization settings** → **Connectors**. Anthropic documents separate controls for [plugins](https://support.claude.com/en/articles/17740565-manage-plugins-skills-and-connectors-from-one-plugins-page) and [connectors](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities). {# [UNVERIFIED: Confirm which organization settings an owner needs for the Relay listing and what a member sees before and after approval.] #}

{% set currentRelayApp = "claude" %}
{% include "relay-mcp-next-steps.njk" %}
{% include "ui-still-copy-script.njk" %}
<script>
(() => {
  const details = document.getElementById('in-the-claude-desktop-app');
  const fragment = '#' + details.id;
  function openFromHash() {
    if (location.hash === fragment) details.open = true;
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  document.querySelectorAll('a[href="' + fragment + '"]').forEach(link => {
    link.addEventListener('click', () => { details.open = true; });
  });
})();
</script>
