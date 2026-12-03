---
title: Connect ChatGPT
description: Add the Relay MCP server in ChatGPT and choose which notes in your Relay Servers it can read.
layout: doc.njk
draft: true
permalink: false
---

{% if docsPreviewDrafts %}
<div id="mcp-draft-chatgpt" style="margin-block:1.5rem;padding:1rem;border:1px dashed rgba(9,9,11,.3);border-radius:7px">

**Draft, not for release.** ChatGPT adds Relay.md and signs in, then stops at “We couldn’t confirm the connection.” Held until that is resolved. This page is unlisted: it isn’t in the sidebar and no page links to it.

</div>
{% endif %}

Connect Relay to ChatGPT to share context between them. ChatGPT can read from and write to the Relay Servers you select.

<style>.cgpt-clip{container:cgpt-clip / inline-size;margin-block:1.5rem}.cgpt-clip iframe{display:block;width:100%;aspect-ratio:8 / 5;border:0;border-radius:7px}@container cgpt-clip (width < 550px){.cgpt-clip iframe{aspect-ratio:4 / 5}}</style>
<figure class="cgpt-clip" id="chatgpt-setup-demo"><iframe title="Adding Relay in ChatGPT on the web: Plugins, Add custom MCP server, the name and server URL, then signing in to Relay and allowing access" src="/assets/relay-mcp/chatgpt-add-server-ghost-text-fixed-ae5ceae6/index.html" loading="lazy"></iframe></figure>


## Add Relay in ChatGPT

### 1. Open Plugins in ChatGPT

Open [Plugins in ChatGPT](https://chatgpt.com/plugins) in a browser, on a computer or a phone. The ChatGPT phone app can’t add a custom server.

{% set still = { name: 'chatgpt-plugins', alt: 'ChatGPT’s Plugins page with the Add button in the top right.', width: 1040, overlays: [{ target: 'add', ring: true }] } %}{% include 'ui-still.njk' %}

### 2. Select Add, then Add custom MCP server

In the top right, select **Add** → **Add custom MCP server**.

{% set still = { name: 'chatgpt-plugins-add-menu', alt: 'ChatGPT’s Plugins page with the Add menu open. Add custom MCP server is the third item.', width: 1040, overlays: [{ target: 'add', ring: true }, { target: 'add-custom-mcp-server', ring: true }] } %}{% include 'ui-still.njk' %}

### 3. Fill in the dialog

Enter `Relay.md` as the name and `https://mcp.relay.md/mcp` as the server URL. ChatGPT doesn’t accept the name `Relay`, because another app already uses it. Check that **Authentication** is set to **OAuth**. Then select **I understand and want to continue** and **Create as a plugin**.

<style>.cgpt-icons{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0 0 1.5rem;max-width:600px;font-size:.9rem;line-height:1.45}.cgpt-icons span{flex:1 1 16rem}.cgpt-icons img{display:block;width:56px;height:56px;border-radius:12px;border:1px solid rgba(9,9,11,.15)}</style>
<p class="cgpt-icons"><span>Optional: to give the plugin Relay’s icon, save one of these and select it under <strong>Icon</strong> before you create the plugin. We haven’t found a way to change the icon afterward.</span><a href="/assets/relay-mcp/relay-icon-on-black-256.png" download><img src="/assets/relay-mcp/relay-icon-on-black-256.png" alt="Relay icon, white on black" width="256" height="256"></a><a href="/assets/relay-mcp/relay-icon-on-white-256.png" download><img src="/assets/relay-mcp/relay-icon-on-white-256.png" alt="Relay icon, black on white" width="256" height="256"></a></p>

{% set still = { name: 'chatgpt-add-custom-mcp-server-filled', alt: 'ChatGPT’s Add custom MCP server dialog with Relay.md as the name, https://mcp.relay.md/mcp as the server URL, Authentication set to OAuth, and the “I understand and want to continue” box checked. Create as a plugin is at the bottom right.', width: 657, overlays: [{ target: 'name', badge: 1, copy: 'Relay.md', label: 'Copy the name Relay.md' }, { target: 'url', badge: 2, copy: 'https://mcp.relay.md/mcp', label: 'Copy the server URL https://mcp.relay.md/mcp' }, { target: 'agree', badge: 3, ring: true, corner: true }, { target: 'create', badge: 4, corner: true, ring: true }], caption: 'Select a numbered field here to copy its value, paste it into ChatGPT, check the box, then select <strong>Create as a plugin</strong>.' } %}{% include 'ui-still.njk' %}

### 4. Continue to Relay.md

ChatGPT shows the new plugin. Select **Continue to Relay.md**. Relay’s sign-in page opens.

{% set still = { name: 'chatgpt-continue-to-relay-md', alt: 'ChatGPT’s prompt for the new plugin: the Relay icon, the name Relay.md, and a Continue to Relay.md button.', width: 432 } %}{% include 'ui-still.njk' %}

### 5. Sign up or sign in to Relay

Select Google, Microsoft, or GitHub. If you don’t have a Relay account yet, the same buttons create a free one, so you don’t need to go anywhere else first.

A window from the provider you picked opens. Choose your account there to continue to Relay.md.

{% set still = { name: 'relay-sign-in', alt: 'Relay’s sign-in page, with buttons to sign in with Google, Microsoft, or GitHub, and a Get started link for new accounts.', width: 650 } %}{% include 'ui-still.njk' %}

### 6. Choose what ChatGPT can access

On Relay’s **Connect ChatGPT** screen, keep **All my Relays** selected. That includes Relay Servers you join later. ChatGPT can read notes across your Relay Servers and edit notes you have permission to edit.

{% set still = { name: 'relay-connect-chatgpt-consent', alt: 'Relay’s Connect ChatGPT screen. All my Relays is selected, Selected Relays and Shared Folders is the other choice, and the buttons are Cancel and Allow access.', width: 704 } %}{% include 'ui-still.njk' %}

To limit ChatGPT to particular Relay Servers or Shared Folders, or to read-only access, choose **Selected Relays and Shared Folders** instead. You can also change access later in [Connected apps](/console/change-assistant-access/).

### 7. Allow access

Select **Allow access**. Relay takes you back to ChatGPT.

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

## Check the connection

Select Relay.md with `@` in the message where you [ask ChatGPT to read your first note](/mcp/#read-your-first-note).

## Workspace accounts

In a Business, Enterprise, or Edu workspace, an admin might need to allow custom MCP servers before you can add Relay. If Relay is already available in your workspace, start at step 4. For setup menus that differ from these steps, see [OpenAI’s custom MCP instructions](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt).

{% include "ui-still-copy-script.njk" %}
