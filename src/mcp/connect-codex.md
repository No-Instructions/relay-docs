---
title: Connect Codex
description: Use your ChatGPT connection in Codex or add Relay directly as an MCP server.
layout: doc.njk
---

Connect Relay to Codex so it can read and edit notes in the Relay Servers and Shared Folders you choose.

If you sign in to Codex with the same ChatGPT account and workspace, Codex can use the Relay connection you [added in ChatGPT](/mcp/connect-chatgpt/). This works in Codex on the web and in the Codex CLI on your computer.

<span id="add-relay-to-the-cli"></span>

## Add Relay in Codex

To add Relay directly as an MCP server, follow these steps.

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

Ask Codex to name a Shared Folder it can see on Relay. If you added Relay directly as an MCP server, you can also open a new Codex session and run `/mcp` to check that `{{ codexMcp.serverName }}` is connected.

To check that Codex can open the right file, [ask it to read a note you recognize](/mcp/#read-your-first-note).

## Troubleshoot the connection

If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

For anything else, ask in [Relay’s Discord](https://discord.relay.md).

{% set currentRelayApp = "codex" %}
{% include "relay-mcp-next-steps.njk" %}
