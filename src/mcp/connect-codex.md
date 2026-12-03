---
title: Connect Codex
description: Add the Relay MCP server to the Codex CLI and choose which notes in your Relay Servers it can read.
layout: doc.njk
draft: true
permalink: false
---

{% if docsPreviewDrafts %}
<div id="mcp-draft-codex" style="margin-block:1.5rem;padding:1rem;border:1px dashed rgba(9,9,11,.3);border-radius:7px">

**Draft, not for release.** These steps are pending end-to-end verification. Codex returns to a localhost address after sign-in, so check that the redirect succeeds. This page is unlisted: it isn’t in the sidebar and no page links to it.

</div>
{% endif %}

Connect Relay to Codex to share context between them. Codex can read from and write to the Relay Servers you select. You add the Relay MCP server in the Codex CLI.

## Add Relay to the CLI

1. In a terminal where the Codex CLI is installed, add the Relay MCP server.

   ```sh
   codex mcp add relay --url https://mcp.relay.md/mcp
   ```

2. If `codex mcp add` doesn’t start sign-in, run `codex mcp login relay`.
3. In your browser, sign in with your Relay account, or create a free one there.
4. On the Relay consent screen, keep **All my Relays** selected. That includes Relay Servers you join later. Codex can read notes across your Relay Servers and edit notes you have permission to edit. To limit Codex to particular Relay Servers or Shared Folders, or to read-only access, choose **Selected Relays and Shared Folders** instead. You can also change access later in [Connected apps](/console/change-assistant-access/).
5. Select **Allow access**. If Relay says “You need a Shared Folder you can edit,” create one in [Relay Console](https://console.relay.md/relays) and connect again.

## Check the connection

Open a new Codex session and run `/mcp` to check that `relay` is connected. Then [read your first note](/mcp/#read-your-first-note).
