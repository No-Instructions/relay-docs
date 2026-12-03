---
title: Check your devices
description: Find which devices have reported activity and which Relay installations need an update.
layout: doc.njk
draft: true
permalink: false
---

To check the reported Relay version and last activity for your Obsidian devices, open **Devices** in Relay Console.

## Find a device that needs an update

1. Sign in to [Relay Console](https://console.relay.md/). Use the same Relay account you use in Obsidian on the device.
2. In the sidebar, select **Devices**. If you see an **Organization** selector, choose **Personal** for your own devices. To check devices reported by organization members, select the organization and look for the member’s name beneath the device name.
3. Find the device by name and platform. Check **Version** for its reported Relay version and **Last seen** for its most recent recorded activity.
4. If you see an up-arrow next to the version, select it. **Update available** shows the available release. **Security update available** marks a release with a security update. Use **Release notes** for details.
5. To install the update, open Obsidian on that device and [update Relay](/guides/update-relay/#update-the-relay-plugin). Check the installed version under **Settings** → **Community plugins** on the device. After the device reports its version again, reload **Devices** and check the **Version** column.

## Identify a missing or unfamiliar device

If **Devices** shows **Relay version unknown**, check the installed version in Obsidian on that device. Rows under **Legacy devices** come from Relay releases that didn’t report an installation ID. A single device can appear more than once there.

If your device is missing, confirm that the Relay plugin is signed in to the same account and reload **Devices**. If Relay Console can’t load the list, try reloading later.

## Optional: Ask an agent to review the list

To have an agent review the list, crop the screenshot to the **Device** and **Version** columns. Hide account, organization, member, and device names you don’t need to share. Keep the versions and update arrows visible.

> Which rows show an available Relay update? List the reported versions and flag any unknown versions.

You can then open Obsidian on the device you want to update.
