---
title: Use an Obsidian folder with Claude or ChatGPT
description: Sync one folder to Relay Cloud, give your assistant read-only access, and verify a small edit in Obsidian.
layout: doc.njk
---

Start with one test note in your Obsidian vault. You’ll ask Claude or ChatGPT to quote a line you haven’t shown it, then optionally let it change a second line and check the result in Obsidian.

Relay for Obsidian syncs the folder to Relay Cloud. Relay MCP lets your assistant open the synced Markdown notes. **Access covers the whole folder**, including notes you add later. Names and note contents your assistant retrieves go to [your AI provider](/mcp/where-your-notes-live/#what-your-ai-provider-sees). Use disposable text for this test.

## Make a test note

1. In Obsidian on your computer, create an empty folder called `Relay test` at the top of your vault, outside any existing Shared Folder.
2. **Before you share the folder**, exclude it from any other service syncing your vault, such as Obsidian Sync, Dropbox, or Google Drive. Check every device. Two services syncing the same files can cause data loss. If you can’t exclude the folder, or if your vault is in iCloud Drive, use a separate local vault outside synced locations. [Check your sync setup](/guides/using-relay-with-other-sync-services/).
3. In `Relay test`, create a note named `Check`. On the first line, type two words and a number you make up. Keep that line out of the chat. On the second line, type `Status: waiting`.

## Sync the folder to Relay Cloud

Already using Relay MCP? Check [Connected apps](https://console.relay.md/mcp/connections) before sharing. If you’ve granted an assistant access to **All my Relays** or the whole server, that access includes new Shared Folders there.

1. [Install and enable Relay](/guides/install-relay-for-obsidian/). Open **Settings → Relay**, sign in, and check **Account**. Use this same Relay account when you connect your assistant.
2. Under **Relay Servers**, open the gear beside a server on Relay Cloud. You can use your [starter server](/guides/create-a-relay-server/#find-your-starter-server). Relay MCP doesn’t support self-hosted servers.
3. Note the exact server name and check **Users**. For this test, choose a server where you’re the only member. Other members can access ordinary Shared Folders on that server, regardless of the permissions you give your assistant.
4. Select **Share local folder**. In **Choose or create folder...**, choose the existing `Relay test` folder. If the dialog stays open, leave **Private** off on your solo server and select **Share**.
5. Check that `Relay test` appears under **Shared Folders on this Relay Server**. Keep Obsidian online with the note open. If you don’t see the folder, [check the sharing steps](/guides/share-a-folder/).

## Give your assistant read-only access

If you already connected this assistant, skip to [reviewing its existing access](#if-you-already-connected-the-assistant).

For a new connection, follow [Connect Claude](/mcp/connect-claude/) or [Connect ChatGPT](/mcp/connect-chatgpt/) in a browser. Use a computer to add Relay to ChatGPT. **Pause at Relay’s access screen before you select Allow access.**

| What you select | What the assistant can reach |
| --- | --- |
| **All my Relays** (the default) | Every Shared Folder you can access on Relay Cloud, including on servers you join later |
| A whole Relay Server | Every folder you can access on that server, including folders added later |
| Only **Relay test** | The contents of that Shared Folder, including notes you add later |

1. Switch from **All my Relays** to **Selected Relays and Shared Folders**.
2. Leave the checkbox next to the server name **unchecked**. Select **Shared Folders** beside the server to expand its folder list.
3. Check only **Relay test**. Change **Can edit** to **Read only**.
4. Confirm that only that folder is selected, then select **Allow access**. Finish the connection steps in the guide for your assistant.

### If you already connected the assistant

Open [Connected apps](https://console.relay.md/mcp/connections) and check the assistant’s existing access. Changing it can affect other chats using this connection.

If you see **All my Relays**, select **Limit access**. Under **Replace all access with**, choose **Relay test** and **Read only**, then select **Replace access**. If you already see individual servers or folders, [review the existing selections](/console/change-assistant-access/#change-an-existing-selection). Check that only **Relay test** is listed and that it says **Read only**.

## Verify the read

Start a new chat with Relay enabled. In both prompts, replace `My server` with the exact server name you noted in Obsidian.

```text
Use Relay to open /My server/Relay test/Check.md. Quote the first line exactly. Don’t change anything.
```

Compare the reply with your two words and number in Obsidian. If they differ, [check the setup](#if-something-goes-wrong) before continuing. If you only want read access, you’re done.

## Verify one edit in Obsidian

In [Connected apps](https://console.relay.md/mcp/connections), check that only **Relay test** is listed for your assistant and change its permission to **Can edit**. Allow up to a minute for the change to take effect. Start a new chat with Relay enabled.

```text
Use Relay to open /My server/Relay test/Check.md. Replace only the line “Status: waiting” with “Status: checked”. If that exact line is missing, stop. Leave everything else unchanged.
```

Review any approval request. In Obsidian, check the original `Check` note. **The first line should be unchanged and the second should say `Status: checked`.** Relay attributes the edit to you.

## If something goes wrong

- **“You need a Shared Folder you can edit.”** Your Relay account needs a folder you can edit to start the connection, even when you give the assistant read-only access. Check your account and the server’s list of Shared Folders.
- **The assistant can’t find the note.** Check that Relay is enabled in the chat, then [verify the folder, account, and path](/mcp/assistant-cant-open-a-note/). Include the server name, folder name, and `.md` extension. [Relay MCP works with Markdown notes](/mcp/server-settings/#what-your-assistants-can-do). It can’t search across your vault or open Canvases or attachments.
- **The edit didn’t appear.** Check **Can edit** and any pending approval. Ask the assistant to reread the second line through Relay before retrying. If it sees the change, check Obsidian’s connection and make sure you opened the shared copy. If changes disappear or revert, check for a second sync service immediately.

## Remove access

In [Connected apps](https://console.relay.md/mcp/connections), switch the folder back to **Read only** to prevent edits. To revoke the whole connection, select **Disconnect**, then **Disconnect** again. Check that the entry disappears. Allow up to a minute for access to end. Your folder stays synced and your note remains in Obsidian.

## Try it with another person

Inviting someone is optional. A **Share Key** lets someone join the server and access its ordinary Shared Folders. Review all of them before sharing the key.

If you want to [invite a collaborator](/guides/invite-a-collaborator/), send the key privately. Have them add **Relay test** to their vault in a location free of other sync services. Turn off **Enable key sharing** after they join. Ask them to add a line to `Check` and look for it in Obsidian.
