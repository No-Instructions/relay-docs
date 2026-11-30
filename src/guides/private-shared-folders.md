---
title: Create a Shared Folder with private access
description: How to share a Relay Shared Folder with only selected users.
layout: doc.njk
---

A [Shared Folder](/guides/share-a-folder/) is like a workspace within a Relay Server. It lets you share a folder from your vault and everything inside it with people on that Relay Server. A Shared Folder with private access is shared only with selected Relay Server users.

The `Private` toggle appears only on Relay Servers whose subscription includes private access for Shared Folders. If you upgraded Relay but do not see the toggle, make sure you are sharing from the Relay Server that has the subscription. Plans apply to Relay Servers, not to your user account.

## Before you start

- The Relay Server must be on a paid plan that includes private access for Shared Folders. If needed, see [our pricing plans](https://relay.md/pricing).
- You must be a Member or Owner on that Relay Server. Relay Server Members can create Shared Folders with private access; you do not need to be the Relay Server owner.
- Use a current version of the Relay Obsidian plugin. See [Update Relay](/guides/update-relay/), or for the adventurous, [Get the latest Relay beta](/guides/install-relay-beta/).

## Create the Shared Folder with private access

### 1. Open the paid Relay Server

Open Relay settings in Obsidian and select a Relay Server that has a plan with private access.

<figure>
  <img src="/assets/private-shared-folders/private-shared-folder-01-paid-relay.png" alt="">
  <figcaption>Private access for Shared Folders is enabled per paid Relay Server, not globally on your account.</figcaption>
</figure>

### 2. Click `Share local folder`

In the Relay Server settings, click `Share local folder`.

Relay opens the folder selector first. The private access controls are behind this selector, and they may be hidden if your folder list is long. Choose or create the folder you want to share before looking for the `Private` toggle.

<figure>
  <img src="/assets/private-shared-folders/private-shared-folder-02-folder-selector.png" alt="">
  <figcaption>The folder selector appears in front of the share dialog. Select the folder first.</figcaption>
</figure>

### 3. Turn on `Private`

After selecting the folder, turn on `Private`.

When `Private` is on, only selected Relay Server users can access this Shared Folder.

<figure>
  <img src="/assets/private-shared-folders/private-shared-folder-03-private-toggle.png" alt="">
  <figcaption>The <code>Private</code> toggle appears after the folder is selected.</figcaption>
</figure>

### 4. Add the users who should have access

Click `Add Users`, then select the users who should be able to access the Shared Folder.

Relay adds you as the Shared Folder owner. Select each person who needs access. Choose **Reader** beside their name for read-only access, or **Member** to let them edit.

<figure>
  <img src="/assets/private-shared-folders/private-shared-folder-04-add-users-0.8.13.png" alt="">
  <figcaption>Select the Relay Server users who should have access to the folder.</figcaption>
</figure>

### 5. Click `Share`

Click `Share` to create the Shared Folder.

The folder appears under `Shared Folders on this Relay Server`.

<figure>
  <img src="/assets/private-shared-folders/private-shared-folder-05-folder-shared.png" alt="">
  <figcaption>The Shared Folder appears on the Relay Server after sharing.</figcaption>
</figure>

## Troubleshooting

### I do not see the `Private` toggle

Select a folder first. Relay opens the folder selector in front of the share dialog, and a long folder list can hide the `Private` toggle behind it. Choose or create the local folder you want to share, then check the share dialog again.

Check that you selected a Relay Server with a plan that includes private access. A paid subscription applies to one Relay Server, not to every Relay Server connected to your user account. If you upgraded a different server, switch to that server or [upgrade this Relay Server](/guides/upgrade-to-a-paid-plan/).

If you are on the right server and still do not see the toggle, [update the Relay plugin](/guides/update-relay/).

### Do I need to be the Relay Server owner?

No. Relay Server Members can create Shared Folders with private access on a Relay Server that supports private access. The creator is added automatically as the Shared Folder owner.

### I do not see the person I want to add

Private access is selected from the users already on that Relay Server. Add the person to the Relay Server first, then create or edit the Shared Folder access list.

### Can I set per-folder view and edit roles?

Yes. The Shared Folder owner or Relay Server owner can open a private Shared Folder in Relay settings and choose **Reader** or **Member** beside a person’s name under **Users with access**. If the person hasn’t been added to the folder, click **Add User** first.

Readers see changes as they happen. Their shared notes are read-only. If a Reader has unpublished note edits from when they could edit the folder, they can open the note, click **Review edits**, and choose **Save a copy**.

## Related guides

- [Upgrade to a paid plan](/guides/upgrade-to-a-paid-plan/)
- [Update Relay](/guides/update-relay/)
- [Save attachments next to your notes](/guides/set-attachment-location/)
