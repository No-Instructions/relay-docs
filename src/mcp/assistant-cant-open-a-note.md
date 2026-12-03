---
title: My assistant can’t open a note
description: Check the connection, Shared Folder access, and path when your assistant cannot find a shared note.
layout: doc.njk
---

You can see the note in Obsidian, but your assistant can’t open it through Relay.

If Relay’s tools are missing, check that the Relay connection is enabled in your assistant. For Claude, see [Claude says Relay didn’t respond](/mcp/claude-says-relay-didnt-respond/).

If the assistant has Relay’s tools but can’t find the note, check the folder, account, and path.

1. In Obsidian, find the note’s Relay Server and the Shared Folder within it. Relay MCP can open notes in the Shared Folders you gave it access to, in Relay Servers on Relay Cloud.
2. In Relay Console, sign in with the Relay account you connected and check the assistant’s entry in **Connected apps**. If the Shared Folder is outside the selected access, [review or change the access](/console/change-assistant-access/).
3. In your prompt, use `/[RELAY]/[SHARED FOLDER]/[SUBFOLDER]/[NOTE].md`. Replace the bracketed names and omit the subfolder segment if the note is at the root of the Shared Folder.

Ask the assistant to quote the first line of the note. Compare it with the file in Obsidian.

For help with Relay MCP, contact [Relay support](https://system3.md/contact).
