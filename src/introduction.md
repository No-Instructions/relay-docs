---
title: Relay for Obsidian
description: Relay is an Obsidian plugin that enables real-time multiplayer collaboration on notes and Canvases.
layout: doc.njk
responsiveClips: true
---
Relay is an Obsidian plugin that enables real-time multiplayer collaboration on notes and Canvases. It's used by:

- knowledge workers in companies
- students and researchers in universities and labs
- tabletop gamers at home

It is the most popular multiplayer solution in the Obsidian world.

{% from "responsive-clip.njk" import sameLineEditing %}
<figure class="home-editing-demo" style="margin-inline:auto">
  {{ sameLineEditing(false, "/assets/same-line-editing/framed-phone-introduction-20cd4367/index.html") | trim }}
</figure>

## How is Relay different?

Relay differs from other popular Obsidian collaboration tools like Obsidian Sync in that it uses a purpose-built, open-source collaboration system called a CRDT to support true real-time multiplayer. [It's not just multiparty file sync](/how-relay-works/real-time-multiplayer-vs-repurposed-file-sync/).

With Relay you can:

- Share specific folders from your vault while keeping the rest private
- Sync keystrokes instantly and see collaborators' cursors as they type
- Work offline and smoothly converge when you come back on

Relay lets you keep what's great about Obsidian — markdown files in a local-first architecture — and add modern team collaboration.

## Is Relay free?

Relay has a free tier and paid tiers. We believe, with Obsidian, that [quality software deserves your hard-earned cash](https://stephango.com/quality-software). By paying for Relay you're funding our small team to continue developing and maintaining what we endorse as a high-quality service.

We do not sell your data and we do not look at it. See our [privacy policy](https://system3.md/privacy). We do not sell advertising. We are self-funded. Our revenue comes entirely from subscriptions from our customers. The paid tiers enable us to maintain a free tier, which makes the service accessible to students, hobbyists, and people just trying it out.

## Quick start

Relay works on all major platforms, both desktop and mobile.

In order to use Relay you need Obsidian. [Download Obsidian here](https://obsidian.md/download).

Startup:

1. Install Relay. Within Obsidian, (1) enable Community Plugins, (2) then browse for the Relay plugin, (3) `Install` it, (4) `Enable` it, and then (5) go to `Options`. For help, see [Obsidian's guide to installing plugins](https://help.obsidian.md/community-plugins).
2. Create a Relay Server. First navigate to the Relay settings screen. Then click `Create` to create a new server, or enter a `Share Key` from your teammate to join an existing server.
3. Add folders. From your Relay Server's settings screen, click `Share local folder` to select a folder from your vault and add it to the Relay Server.
4. Add team members. Give collaborators your Relay Server's `Share Key` to invite them to the server.

## Key features

- Multiplayer markdown: Real-time collaboration on `.md` files with live cursors
- Shared folders: Choose folders from your vault and share them, including all of their subfolders
- [Relay MCP](https://relay.md/mcp) lets Claude and ChatGPT read Markdown notes in Shared Folders on Relay Cloud. You choose which folders each assistant can access and whether it can edit.
- Sync images, PDFs, and other files with Universal File Sync. The Free plan includes 1 GB of cloud storage per Relay Server. If you self-host, you provide the storage.
- [Canvas multiplayer](/how-relay-works/canvas-collaboration/): Real-time collaboration on Obsidian Canvas files
- On-premise/self-hosted deployment: Deploy Relay on your own infrastructure for complete control. Free on every Relay plan — see [What Relay can see](/how-relay-works/what-relay-can-see/).

See our [Pricing](https://relay.md/pricing) page for a more comprehensive list of features, and our [Roadmap](https://relay.md/relay/releases) for a preview of what's to come.

## Need help?

- Join the [Relay Discord community](https://discord.relay.md) to chat with Relay users and staff
