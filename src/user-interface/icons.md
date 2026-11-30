---
title: Relay UI icons
description: Identify Relay’s connection, draft mode, conflict, external file, and settings icons in Obsidian.
layout: doc.njk
---
Relay’s icons show connection status and conflicts, and give you access to draft mode and settings.


## Satellite icons

Relay sends updates from your device to a Relay Server, which passes them to your collaborators. Their updates reach you through the same server. The satellite icons show whether Relay is connected to that server.

<figure class="ui-detail" style="max-width:305px">
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Note header controls: a purple satellite, a book, and a three-dot menu." viewBox="0 0 305 130" style="display:block;width:100%;height:auto">
    <image href="/assets/icons/note-header-connected-0.8.13.png" x="0" y="40" width="305" height="90"/>
    <path d="M 122.37 9.26 L 96 62 M 95.55 49.48 L 96 62 L 106.28 54.85" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 122.37 9.26 L 96 62 M 95.55 49.48 L 96 62 L 106.28 54.85" fill="none" stroke="#075ee8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <figcaption>A purple satellite means Relay is connected.</figcaption>
</figure>

In a shared note where you can edit, click the satellite to enter draft mode. The icon changes to an unplugged cable. You can keep writing, and Relay holds your edits on this device. Click the cable to leave draft mode and share your edits when connected. While you're in draft mode, a counter such as **44↑** beside the cable shows how many edits Relay is holding.

<figure class="ui-detail" style="max-width:305px">
  <img src="/assets/icons/note-header-draft-mode-with-count.png" alt="Note header in draft mode: a grey unplugged cable with 44↑ beside it.">
  <figcaption>Draft mode: the unplugged cable, with 44 edits held on this device.</figcaption>
</figure>

A cloud with a slash means the note is disconnected.

<figure class="ui-detail" style="max-width:305px">
  <img src="/assets/icons/note-header-disconnected.png" alt="Note header with a grey cloud with a slash through it.">
  <figcaption>Disconnected.</figcaption>
</figure>

Readers see a book with a lock in the note header, in place of Obsidian's reading-view button. Their shared notes are read-only, so there is no satellite or draft mode.

<figure class="ui-detail" style="max-width:305px">
  <img src="/assets/icons/note-header-reader.png" alt="Note header with a purple book with a lock.">
  <figcaption>Reader access: the book with a lock.</figcaption>
</figure>

The icon in the file explorer applies to the Shared Folder. To connect or disconnect the folder, right-click it and select **Relay: Connect** or **Relay: Disconnect**.

## Conflicts and folder icons

Relay keeps a local record of edits to each shared note. When Relay cannot merge your edits with a collaborator’s, it shows a banner and marks the note.

If the **Merge conflict -- click to resolve** banner appears, click it to resolve the conflict. To check a folder’s status, open Obsidian’s command palette and run **Relay: Show sync status: [folder name]**.

In the **Sync status** sidebar, look under **Conflicts** for notes that need attention. For the steps, see [Find other notes with conflicts](/guides/resolve-local-conflicts/#find-other-notes-with-conflicts).

For Markdown notes, Relay also marks a note with an unresolved conflict in Obsidian’s file explorer with a dot in your theme’s warning color.

<figure class="ui-detail" style="max-width:552px">
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The note Check conflict indicators has an orange dot at the right of its row in Obsidian’s file explorer." viewBox="0 0 552 92" style="display:block;width:100%;height:auto">
    <image href="/assets/icons/conflict-dot-0.8.13.png" x="0" y="40" width="552" height="52"/>
    <path d="M 480 8 L 510.33 54.29 M 499.28 48.38 L 510.33 54.29 L 509.32 41.80" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 480 8 L 510.33 54.29 M 499.28 48.38 L 510.33 54.29 L 509.32 41.80" fill="none" stroke="#075ee8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <figcaption>A note with a local conflict in Obsidian’s file explorer.</figcaption>
</figure>

When you’re signed out, the satellite icon is not shown in the note header. A **Login to enable Live edits** banner appears.

<figure class="ui-detail">
  <img src="/assets/icons/signed-out.png" alt="A shared note with a Login to enable Live edits banner and no satellite icon in its header." width="1360" height="145">
  <figcaption>A shared note while signed out.</figcaption>
</figure>

The folder’s stack icon identifies a Shared Folder. For a folder connected to a Relay Server, the satellite is always shown and the stack appears when you hover over the folder. The satellite is purple when connected and grey when disconnected.

<figure class="ui-detail" style="max-width:560px">
  <img src="/assets/icons/shared-folder-detail-0.8.13.png" alt="The Bases guide folder row with a stack and satellite on its right." width="678" height="72" style="width:100%;height:auto">
  <figcaption>The stack identifies the Shared Folder; the satellite shows its connection.</figcaption>
</figure>

## External file icon

When your note links to a file outside the same Shared Folder, Relay shows a file icon with an exclamation point next to the link. Your collaborators may not have access to the linked file.

<figure class="ui-detail" style="max-width:420px">
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Private reference link in a note has a file icon with an exclamation point beside it." viewBox="0 0 610 115" style="display:block;width:100%;height:auto">
    <image href="/assets/icons/external-link-inline.png" x="0" y="40" width="610" height="75"/>
    <path d="M 322 8 L 288.42 55.32 M 289.89 42.88 L 288.42 55.32 L 299.68 49.82" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 322 8 L 288.42 55.32 M 289.89 42.88 L 288.42 55.32 L 299.68 49.82" fill="none" stroke="#075ee8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <figcaption>A link outside the Shared Folder in Live Preview.</figcaption>
</figure>

To include the linked file in the Shared Folder, move it into that folder.

## Ribbon icon

To open Relay settings, click the Relay satellite icon in Obsidian’s ribbon.

<figure class="ui-detail" style="max-width:300px">
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Part of Obsidian’s vertical ribbon, with Relay’s satellite icon below the other controls." viewBox="0 0 108 258" style="display:block;width:80px;max-width:100%;height:auto">
    <image href="/assets/icons/ribbon-detail.png" x="0" y="40" width="108" height="218"/>
    <path d="M 95 165 L 71.33 193.29 M 73.78 181.01 L 71.33 193.29 L 82.99 188.71" fill="none" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 95 165 L 71.33 193.29 M 73.78 181.01 L 71.33 193.29 L 82.99 188.71" fill="none" stroke="#075ee8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <figcaption>The Relay satellite icon in the ribbon.</figcaption>
</figure>

## Troubleshooting

For help with an icon state you cannot explain, contact us in the [Relay Discord](https://discord.relay.md). Include your Relay version and a screenshot.
