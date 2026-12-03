---
title: Connect Claude Code
description: Add the Relay MCP server in Claude Code and sign in to Relay from the terminal.
layout: doc.njk
draft: true
permalink: false
---

{% if docsPreviewDrafts %}
<div id="mcp-draft-claude-code-direct" style="margin-block:1.5rem;padding:1rem;border:1px dashed rgba(9,9,11,.3);border-radius:7px">

**Draft, not for release.** Claude Code sign-in is blocked by a redirect error. These steps are pending end-to-end verification. This page is unlisted: it isn’t in the sidebar and no page links to it.

</div>
{% endif %}

Connect Relay to Claude Code to work with the notes in your Relay Servers from the terminal. You add the Relay MCP server in Claude Code and sign in to Relay from there.

If you added Relay in Claude on the web, Claude Code already has it. See [Connect Claude](/mcp/connect-claude/#in-claude-code).

## Add Relay in Claude Code

1. In a terminal, add the Relay MCP server.

   ```sh
   claude mcp add --transport http relay https://mcp.relay.md/mcp
   ```

2. Open Claude Code and run `/mcp`. `/mcp` manages servers that are already added; Claude Code has no command inside a session that adds one.
3. Select **relay**, then select **Authenticate**. Your browser opens.
4. In your browser, sign in with your Relay account, or create a free one there.
5. On the Relay consent screen, keep **All my Relays** selected. That includes Relay Servers you join later. Claude Code can read notes across your Relay Servers and edit notes you have permission to edit. To limit Claude Code to particular Relay Servers or Shared Folders, or to read-only access, choose **Selected Relays and Shared Folders** instead. You can also change access later in [Connected apps](/console/change-assistant-access/).
6. Select **Allow access**, then go back to the terminal.

To sign in without opening a session, run `claude mcp login relay` in an interactive terminal.

## Choose where the server is added

`claude mcp add` adds the server for you in the current folder. To change that, add a scope to the command:

| Scope | Who gets the server |
| --- | --- |
| `-s local` | You, in the current folder. This is what you get with no scope. |
| `-s user` | You, in every folder. |
| `-s project` | Everyone who works in the project, through a shared `.mcp.json` file. Each person signs in to Relay with their own account. |

## Check the connection

Run `/mcp` and check that **relay** is connected. Then [read your first note](/mcp/#read-your-first-note).

{% if docsPreviewDrafts %}
<div style="margin-block:1.5rem;padding:1rem;border:1px dashed rgba(9,9,11,.3);border-radius:7px">

**Draft notes, preview only.**

- Sign-in can stop at auth.system3.md with “Redirect URIs must use HTTPS or an HTTP loopback IP address.” Verify the loopback redirect during the end-to-end check.
- `claude mcp login relay` needs an interactive terminal. Run by an agent from a non-interactive shell it fails with “stdin isn’t a terminal.” Decide after the retest whether that belongs on the page.
- To verify after the deploy: each step above in order; what the terminal shows after **Allow access**; where the server appears in `/mcp` (expected under **User MCPs**, not seen yet); the tool label in a session; whether “each person signs in with their own account” holds for `-s project`.
- To add after the retest: a `/mcp` still with the server listed, and the sign-in screens if they differ from Connect Claude.

</div>
{% endif %}
