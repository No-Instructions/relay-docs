---
title: MCP server settings
description: Look up the Relay MCP server URL, the sign-in method, and what your assistants can do with your notes.
layout: doc.njk
---

Relay MCP is a remote MCP server at `https://mcp.relay.md/mcp` that signs you in with your Relay account.

For step-by-step setup, [choose your assistant](/mcp/#connect-your-assistants). Once connected, [test it with a note you know](/mcp/#read-your-first-note).

## Connection

| Setting | Value |
| --- | --- |
| Server URL | `https://mcp.relay.md/mcp` |
| Connection type | Streamable HTTP over HTTPS |
| Supported Relay Servers | Relay Servers on Relay Cloud |
| Authentication | OAuth with your Relay account. Relay uses `auth.system3.md` for sign-in. |
| What each choice covers | **All my Relays** covers the Relay Servers your account can access. With **Selected Relays and Shared Folders**, you can grant access to a whole Relay Server or to individual Shared Folders within it. |
| Path | `/[RELAY]/[SHARED FOLDER]/[SUBFOLDER]/[NOTE].md` |

Replace the bracketed names with your own. Omit `[SUBFOLDER]/` when the note is at the root of the Shared Folder. For a nested note, include each subfolder in order.

<span id="tools"></span>

<span id="common-note-operations"></span>

<span id="what-an-assistant-can-do"></span>

## What your assistants can do

These operations apply to Markdown notes. Assistants open one note at a time. Indexed search across all your notes is not available yet. Images, other attachments and Canvas files aren't supported yet.

Your assistants may list an editing tool even with read-only access. The edit is refused.

| Action | Required access |
| --- | --- |
| List the notes in a folder. | **Read only** or **Can edit**. |
| Open a Markdown note. | **Read only** or **Can edit**. |
| Replace a passage in an existing note. | **Can edit**. |
| Append text to an existing note. | **Can edit**. |

The permission applies to the Relay Server or Shared Folder containing the note. Your Relay account must also have permission to perform the action.
