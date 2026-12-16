---
title: Relay MCP
description: Connect your AI assistants to the notes in your Relay Servers.
layout: doc.njk
---

Relay MCP connects your AI assistants to Markdown notes in Shared Folders on Relay Cloud. You and your teammates can work on the same notes in Obsidian, Claude, ChatGPT, or another app that supports MCP.

<style>@media (max-width: 599px) { #mcp-hero { display: none; } }</style>
<figure id="mcp-hero"><iframe title="Claude and Obsidian working on the same note" src="/assets/relay-mcp/hero-ghost-text-fixed-5b58ba1f/index.html" loading="lazy" style="display:block;width:100%;aspect-ratio:8/5;border:0"></iframe></figure>

<span id="connect-your-assistant"></span>

## Connect your assistants

Starting in Obsidian? [Try Claude or ChatGPT with one folder from your vault](/mcp/obsidian/). You’ll start with read-only access and check the result in Obsidian.

- [Connect Claude](/mcp/connect-claude/)
- [Connect ChatGPT](/mcp/connect-chatgpt/)
- [Connect Claude Code](/mcp/connect-claude-code/)
- [Connect Codex](/mcp/connect-codex/)
- For other apps that support MCP, use the [Relay MCP server settings](/mcp/server-settings/).

<span id="start-with-a-shared-folder"></span>
<span id="dont-have-a-relay-yet"></span>
<span id="don-t-have-a-relay-yet"></span>

**New to Relay?** You can create a free account during setup, or [create one now](https://console.relay.md/start).

If the note you want to use is only in your Obsidian vault, [share its folder](/guides/share-a-folder/) on a [Relay Cloud server](/guides/choose-how-to-host-relay/#relay-cloud) first.

<span id="read-your-first-note"></span>

## Try it

Use one of your own notes in place of the launch plan.

1. **See what it can reach.** Ask: “What do you see on Relay?”
2. **Read a note you know.** Ask your assistant to read the note. Open the note in Obsidian and compare.
3. <span id="optional-edit-a-note"></span>**Make an edit and watch it land.** With the note open in Obsidian, ask your assistant to make a change. The note updates in Obsidian. If you chose read-only access, skip this step.

If your assistant can’t open a note, [check the Shared Folder and path](/mcp/assistant-cant-open-a-note/).

<style>
.mcp-example-clip { container: mcp-example-clip / inline-size; margin-block: 1.5rem; }
.mcp-example-clip iframe { display: block; width: 100%; max-width: 740px; margin-inline: auto; aspect-ratio: 740 / 820; border: 0; }
@container mcp-example-clip (width < 550px) {
  .mcp-example-clip iframe { max-width: 402px; aspect-ratio: 402 / 1060; }
}
</style>
<figure class="mcp-example-clip" id="see-what-it-can-reach-demo">
  <iframe title="Asking Claude what it can see on Relay" src="/assets/relay-mcp/list-notes-sidebar-only-7f0cf057/index.html" loading="lazy"></iframe>
</figure>

<span id="what-you-can-ask"></span>

## Carry context between your assistants

What one assistant saves, the others can pick up.

- **Save what you worked out.** “Add what we just decided to the launch plan.”
- **Pick it up somewhere else.** In another chat, another app or on your phone: “Get the launch plan and carry on from there.”

## What your assistants can do today

Your assistants can list the notes in a Shared Folder, open a Markdown note, and edit it. They open notes one at a time: searching across all your notes isn't available yet. Images, other attachments and Canvas files aren't supported yet either.

<span id="what-your-assistant-can-reach"></span>

## What your assistants can reach

You choose which Relay Servers and Shared Folders your assistants can reach and whether they can edit notes or have read-only access. [See where your notes live](/mcp/where-your-notes-live/).

{% set currentRelayApp = "overview" %}
{% include "relay-mcp-next-steps.njk" %}
