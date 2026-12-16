---
title: Storage for shared files
description: Which files count toward the 1 GB of cloud storage per Relay Server on the Free plan, where to check the file size limit, and how self-hosting works.
layout: doc.njk
---

Everything in a Shared Folder is stored on its Relay Server. If you use [Relay Cloud](/0.8.12/guides/choose-how-to-host-relay/#relay-cloud), the Free plan includes 1 GB of storage per Relay Server, shared across all its folders. Bases, images, audio, video, PDFs, and other files count toward that allowance. Markdown notes and Canvases sync on every plan without counting toward the storage allowance.

If you [self-host a Relay Server](/0.8.12/guides/choose-how-to-host-relay/#self-hosted-relay-server), everything in its Shared Folders lives in the storage you provide.

## Why the server stores your files

The Relay Server keeps a copy of each shared file so collaborators can receive it when your device is offline.

For how devices exchange updates through the server, see [How Relay connects your devices](/0.8.12/how-relay-works/device-connections/).

## Which files count toward storage

| Files | Count toward cloud storage |
| --- | --- |
| Markdown notes (`.md`) and Canvases (`.canvas`) | No |
| Bases (`.base`), images, audio, video, and PDFs | Yes |
| Other files, such as `.html`, `.txt`, `.csv`, and `.json` | Yes |

Which file types sync is set separately for each Shared Folder on each device. Storage unlocks the settings for files that count toward it, and the settings for images, PDFs, audio, video, and Bases are already on. **Other files** stays off until you turn it on for the folder on each device. For the steps and every extension, see [Sync non-Markdown files](/0.8.12/guides/sync-non-markdown-files/).

## Self-hosted storage

You can self-host a Relay Server with S3-compatible storage on your own infrastructure. Self-hosting is free on every Relay plan. You provide and manage the server and storage for your shared notes, Canvases, and files. This is bring-your-own storage: you don't pay Relay for it.

For deployment instructions, use the [Relay Server template](https://github.com/No-Instructions/relay-server-template). For the broader choice of where to run Relay, see [Choose how to host Relay](/0.8.12/guides/choose-how-to-host-relay/).

<span id="relay-hosted-storage"></span>

## Cloud storage

If you own a server with cloud storage, open **Relay Servers** in Relay Console and select your server. Under **Storage**, check **Total storage** for the server’s allowance and **File size limit** for the largest individual file you can upload.

On Relay Cloud, the Free plan allows files up to 100 MB each. If you own an older Relay Server on the Free plan, you may see **20 MB** under **File size limit**. [Contact us](https://system3.md/contact) to have it raised to **100 MB** at no cost.

Only the server’s owner can upgrade its plan. If you joined someone else’s server, ask the owner to check these limits. To choose a plan, see [plans and storage allowances](https://relay.md/pricing), then [upgrade your Relay Server](/0.8.12/guides/upgrade-to-a-paid-plan/).

## Settings without storage

If a Relay Server has no storage allowance, Relay locks the sync settings for Bases, images, audio, video, PDFs, and **Other files**. To see them, open Relay settings, select the folder under **My vault**, and scroll to **Sync settings for this device**. A **Buy storage** button appears below the locked settings. Notes and Canvases keep syncing, because they don't count toward storage.

<figure style="max-width:420px">
  <img src="/assets/bases-guide-20260917/storage-settings.png" alt="Relay sync settings with Markdown and Canvas turned on and Bases locked" width="622" height="398" loading="lazy">
  <figcaption>On a Relay Server without storage, Bases and the settings below it are locked. Markdown and Canvas stay on.</figcaption>
</figure>

## Files inside the Shared Folder

A note or Canvas can link to a file elsewhere in your vault, but only files inside the Shared Folder sync. To have Obsidian save new attachments there, see [Save attachments next to your notes](/0.8.12/guides/set-attachment-location/).
