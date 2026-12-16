---
title: Connect ChatGPT
description: Add Relay in ChatGPT and choose which notes it can read or edit.
layout: doc.njk
permalink: /mcp/connect-chatgpt/
hideInlineToc: true
---

Connect Relay to ChatGPT so it can read and edit notes in the Shared Folders you choose.

Using Obsidian? [Try ChatGPT with one folder from your vault](/mcp/obsidian/) and check what it can read before you allow edits.

{% from "responsive-clip.njk" import responsiveClipFigure %}
{% set chatgptSetup = "/assets/relay-mcp/relay-mcp-chatgpt-add-server-v2-c02dfb52/index.html" %}

{{ responsiveClipFigure("chatgpt-setup-demo", { source: chatgptSetup, ratio: "700 / 437" }, { source: chatgptSetup, ratio: "360 / 450" }, "Add Relay as a custom MCP server in ChatGPT and allow access") }}

<span id="quick-start"></span>

## Connect Relay

<span id="add-relay-in-chatgpt"></span>

<span id="from-your-computer"></span>
<span id="in-your-browser"></span>

### In your browser, on a computer

Add Relay to ChatGPT on a computer. ChatGPT can't add it from a phone.

1. Open [Plugins in ChatGPT](https://chatgpt.com/plugins), select **Add** (in the top right), then **Add custom MCP server**.

   {% set still = { name: 'chatgpt-plugins-add-menu', alt: 'The Plugins header with Add and the Add custom MCP server menu item.', overlays: [{ target: 'add', badge: 1 }, { target: 'add-custom-mcp-server', badge: 2, ring: true }] } %}{% include 'ui-still.njk' %}

2. Type **Relay.md** in **Name**. ChatGPT doesn’t accept the name `Relay`, because another app already uses it. Under **Connection**, paste <span class="inline-copy" data-copy-label="Copy the MCP server URL"><code>https://mcp.relay.md/mcp</code></span> into **Server URL**. Leave **Authentication** set to **OAuth**.

   <style>.cgpt-icons{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0 0 1.5rem;max-width:600px;font-size:.9rem;line-height:1.45}.cgpt-icons span{flex:1 1 16rem}.cgpt-icons img{display:block;width:56px;height:56px;border-radius:12px;border:1px solid rgba(9,9,11,.15)}</style>
   <p class="cgpt-icons"><span>Optional: to give the plugin Relay’s icon, save one of these and select it under <strong>Icon</strong> before you create the plugin. We haven’t found a way to change the icon afterward.</span><a href="/assets/relay-mcp/relay-icon-on-black-256.png" download><img src="/assets/relay-mcp/relay-icon-on-black-256.png" alt="Relay icon, white on black" width="256" height="256"></a><a href="/assets/relay-mcp/relay-icon-on-white-256.png" download><img src="/assets/relay-mcp/relay-icon-on-white-256.png" alt="Relay icon, black on white" width="256" height="256"></a></p>

   {% set still = { name: 'chatgpt-add-custom-mcp-server-filled', alt: 'The Add custom MCP server form with the Relay icon selected, Relay.md in Name, the Relay server URL, OAuth selected, and the warning acknowledged.', zoom: true, overlays: [{ target: 'icon', ring: true }, { target: 'name', bounds: { x: 44, y: 164, width: 560, height: 36 }, badge: 1, badgeLeft: true, badgeInset: 3, ring: true }, { target: 'url', bounds: { x: 44, y: 330, width: 560, height: 36 }, badge: 2, badgeLeft: true, badgeInset: 3, copy: 'https://mcp.relay.md/mcp', label: 'Copy the MCP server URL from the form' }, { target: 'checkbox', badge: 3, badgeLeft: true, badgeInset: -3, ring: true }, { target: 'create', badge: 4, corner: true, ring: true }] } %}{% include 'ui-still.njk' %}

3. Review the warning, select **I understand and want to continue**, then select **Create as a plugin**.
4. Continue to **Relay.md** when prompted, then sign in to Relay if asked.

   {% set still = { name: 'chatgpt-continue-to-relay-md', alt: 'The ChatGPT sign-in prompt with Continue to Relay.md.', overlays: [{ target: 'continue', ring: true }] } %}{% include 'ui-still.njk' %}

   {% set still = { name: 'relay-sign-in', alt: 'Relay sign-in options for Google, Microsoft, and GitHub.', width: 650 } %}{% include 'ui-still.njk' %}

5. [Choose ChatGPT’s access level](#allow-chatgpt-to-access-relay). Select **Allow access**.
6. Back in ChatGPT, select **Try in chat**.

   {% set still = { name: 'chatgpt-relay-md-plugin-page', alt: 'The Relay.md plugin with the Try in chat button.', overlays: [{ target: 'try-in-chat', ring: true }] } %}{% include 'ui-still.njk' %}

{# [UNVERIFIED: Confirm the continue button label when the plugin is named Relay.md, the default OAuth fields and Relay consent screen, and whether ChatGPT requires a separate Install step.] #}

<span id="from-your-phone"></span>
<span id="in-the-chatgpt-mobile-app"></span>

### On a phone

You can't add Relay to ChatGPT from a phone. The link opens the ChatGPT app, and the app can't add it. Add Relay on a computer first. It then works in the ChatGPT app on iOS and Android with the same account and workspace.

### From Codex

If you sign in to Codex with the same ChatGPT account and workspace, Codex can use the Relay connection you added in ChatGPT. This works in Codex on the web and in the Codex CLI on your computer. To check it, ask Codex to name a Shared Folder it can see on Relay.

To add Relay directly as an MCP server, follow these steps.

1. In a terminal where the Codex CLI is installed, run this command.

   ```sh
   codex mcp add {{ codexMcp.serverName }} --url https://mcp.relay.md/mcp
   ```

2. If sign-in doesn’t start, run `codex mcp login {{ codexMcp.serverName }}`.
3. In your browser, sign in to Relay, [choose Codex’s access level](#allow-chatgpt-to-access-relay), and select **Allow access**. Your browser then shows **Authentication complete**. Close the tab and go back to the terminal.
4. Open a new Codex session and run `/mcp` to check that `{{ codexMcp.serverName }}` is connected.

For more on connecting and checking Relay in Codex, see [Connect Codex](/mcp/connect-codex/).

## Allow ChatGPT to access Relay

1. If Relay asks you to sign in, choose Google, Microsoft, or GitHub. If you don’t have a Relay account, select **Get started** to create one for free.
2. On Relay’s access screen, **All my Relays** is selected by default. This gives ChatGPT access to every Shared Folder you can access on Relay Cloud, including on servers you join later. ChatGPT can edit notes you have permission to edit. To [limit ChatGPT to one folder](/mcp/obsidian/#give-your-assistant-read-only-access) or choose read-only access, select **Selected Relays and Shared Folders**. You can change access later in [Connected apps](/console/change-assistant-access/).
3. Select **Allow access** to finish connecting.

   {% set still = { name: 'relay-connect-chatgpt-consent', alt: 'The Connect ChatGPT screen with the access choices and Allow access.', overlays: [{ target: 'allow', ring: true }] } %}{% include 'ui-still.njk' %}

## Check the connection

To test with a note you know, open a ChatGPT chat. Select **Relay.md** with `@` or from the composer’s **Plugins** menu. Ask ChatGPT to [read a note you recognize](/mcp/#read-your-first-note). If the answer matches the note in your Shared Folder, Relay is connected.

{% set still = { name: 'chatgpt-ask-relay-md', alt: 'A ChatGPT message with Relay.md selected in the composer.' } %}{% include 'ui-still.njk' %}

{% set still = { name: 'chatgpt-relay-md-first-reply', alt: 'ChatGPT starting its reply to a message that mentions Relay.md.' } %}{% include 'ui-still.njk' %}

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

{# [UNVERIFIED: Confirm the no-editable-folder message and whether it also appears when choosing read-only access.] #}

For anything else, ask in [Relay’s Discord](https://discord.relay.md).

<span id="use-relay-in-your-chatgpt-apps"></span>

## Add once, use it in every ChatGPT app

Connect Relay once in a browser on a computer, then use it in these apps with the same ChatGPT account and workspace.

- ChatGPT chat at [chatgpt.com](https://chatgpt.com/), in the desktop app for macOS and Windows, and in the mobile app for iOS and Android
- Codex at [chatgpt.com](https://chatgpt.com/codex) and in the Codex CLI on your computer when you sign in with ChatGPT. See [From Codex](#from-codex).

## ChatGPT plans and workspace accounts

<span id="before-you-start"></span>

You can add Relay on any ChatGPT plan, including Free.

On Business, ask an admin or owner to create the plugin. On Enterprise or Edu, an admin, owner, or authorized member can connect it. On Business, Enterprise, and Edu, an admin or owner can publish it for the workspace. For plan and workspace requirements, see [OpenAI’s guide to connecting custom MCP servers](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

{# Matt tested Free and Pro himself on 2026-12-08: both work. #}

{% set currentRelayApp = "chatgpt" %}
{% include "relay-mcp-next-steps.njk" %}
{% include "ui-still-copy-script.njk" %}
