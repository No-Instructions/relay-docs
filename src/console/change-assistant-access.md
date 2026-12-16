---
title: Change an assistant’s access
description: Limit an assistant to a Relay Server or Shared Folder, change what it can edit, or disconnect it.
layout: doc.njk
---

To change what a connected assistant can read or edit, open [Connected apps](https://console.relay.md/mcp/connections) in Relay Console with the Relay account you used to connect it. The assistant’s entry shows whether it has access to all your Relay Servers or to specific Relay Servers and Shared Folders.

## Limit broad access

1. Find the assistant. If its access is **All my Relays**, select **Limit access**.
2. Under **Replace all access with**, choose a Relay Server or one Shared Folder within it.
3. To let the assistant only read notes there, select **Read only**. To let it edit notes where you have edit permission, select **Can edit**.
4. Select **Replace access**.
5. Check that the assistant’s entry lists the Relay Server or Shared Folder you chose in place of **All my Relays**.

## Change an existing selection

1. To change what the assistant can do, select **Read only** or **Can edit** next to the Relay Server or Shared Folder.
2. To add a Relay Server or Shared Folder, select **Add access**, choose a Relay Server or Shared Folder and its permission, then select **Add access** again. If you grant access to a whole Relay Server, its permission replaces any individual selections for Shared Folders on that Relay Server.
3. To remove one selection, select the pencil icon (**Edit access**), then **Remove** next to the Relay Server or Shared Folder. To remove the last selection, disconnect the assistant.
4. Check that the assistant’s entry shows the Relay Server or Shared Folder and permission you selected.

<span id="disconnect-an-app"></span>

## Disconnect an assistant

1. On the assistant’s entry, select **Disconnect**.
2. In the confirmation, select **Disconnect** again.
3. Check that the assistant disappears from **Connected apps**. To authorize it again, [start the connection from your assistant](/mcp/#connect-your-assistants).

## Troubleshoot an access change

If **Connected apps** fails to load, select **Try again**. If a change fails to save, check the assistant’s listed selections and repeat the change. To check an access change, start a new chat or session and ask the assistant to read a known note in a Shared Folder it should still be able to access. If the read fails, [check the connection, account, and note path](/mcp/assistant-cant-open-a-note/).

For more information, see [what each choice covers](/console/connected-apps/).
