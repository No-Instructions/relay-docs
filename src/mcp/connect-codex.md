---
title: Connect Codex
description: Add Relay to Codex on your computer and choose which notes Codex can read or edit.
layout: doc.njk
---

Connect Relay to Codex so it can read and edit notes in the Relay Servers and Shared Folders you choose.

Use this setup for Codex on your computer, whether you run it in the terminal, in the Codex app, or in an IDE. Adding Relay in ChatGPT does not add it to Codex on your computer.

<span id="add-relay-to-the-cli"></span>

## Add Relay in Codex

1. In a terminal on Mac, Windows, or Linux where the Codex CLI is installed, run this command.

   ```sh
   codex mcp add {{ codexMcp.serverName }} --url https://mcp.relay.md/mcp
   ```

2. If sign-in doesn’t start, run `codex mcp login {{ codexMcp.serverName }}`.
3. In your browser, sign in to Relay and choose what Codex can access.

   - **All my Relays** gives Codex access to every Shared Folder you can access, including in Relay Servers you join later.
   - **Selected Relays and Shared Folders** gives Codex access to the Relay Servers or Shared Folders you choose. Set each to **Read only** or **Can edit**.

4. Select **Allow access**. Your browser then shows **Authentication complete**. Close the tab and go back to the terminal.

To change what Codex can access later, use [Connected apps](/console/change-assistant-access/).

## Check the connection

Open a new Codex session and run `/mcp` to check that `{{ codexMcp.serverName }}` is connected. Ask Codex to name a Shared Folder it can see on Relay.

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

For anything else, ask in [Relay’s Discord](https://discord.relay.md).

{% set currentRelayApp = "codex" %}
{% include "relay-mcp-next-steps.njk" %}
