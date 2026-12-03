---
title: Where your notes live
description: Your notes stay in your Relay Server as files. Your assistants open them there, so no assistant holds the only copy.
layout: doc.njk
---

Your notes live in Shared Folders on your Relay Server, as files: Markdown notes, along with any Canvases, Bases and attachments you keep beside them. Your assistants open and edit the notes there. Claude and any other app you connect work from the same notes, and none of them holds the only copy.

## How your notes are organized

A Relay Server contains Shared Folders, and a Shared Folder contains your notes and subfolders. Your assistant reaches a note by its path: the Relay Server, then the Shared Folder, then the note, as in `/Acme/Team notes/Launch.md`.

## Your context, wherever you work

An assistant’s built-in memory stays inside that assistant. A note in your Relay Server is yours, and it goes wherever you want it. What you save from one session is there for the next session, the next app and the next person you work with, and it’s still there if you stop using that assistant.

<span id="shared-folder-permissions"></span>
<span id="folder-permissions"></span>

## What you control

- You choose which Relay Servers and Shared Folders each assistant can reach, and whether it can edit notes or only read them.
- You can [change an assistant’s access](/console/change-assistant-access/) or disconnect it at any time. Your notes stay where they are.
- An assistant edits as you. Its changes go into the live note, merge with other people’s edits and show as yours, and it can change only the notes you have permission to edit.

<span id="data-shared-with-the-app"></span>

## What your AI provider sees

An assistant can list folders and open notes only within the access you gave it. When it does, those names and that note’s contents go to your AI provider and become part of your conversation. For more information, see Relay’s [privacy policy](https://system3.md/privacy) and [terms](https://system3.md/terms).

## Your notes as files on your computer

To keep your notes as files on your own computer, [set up Relay for Obsidian](/guides/set-up-relay/). Each Shared Folder syncs to a folder of Markdown files in your vault, and you can open those files in any app, with or without Relay.

You can also [host a Relay Server yourself](/guides/choose-how-to-host-relay/). Relay MCP connects to Relay Servers hosted on Relay Cloud. MCP for self-hosted Relay Servers is coming soon.

## Related guides

- [MCP server settings](/mcp/server-settings/)
- [Share a folder](/guides/share-a-folder/)
- [Invite someone to collaborate](/guides/invite-a-collaborator/)
