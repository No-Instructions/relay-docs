// Shared by the public navigation script and the small, inline docs redirects.
// Match a whole registered tuple. No free-form creative IDs or country codes.
function paidCampaign(search) {
  const input = new URLSearchParams(search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  for (const key of input.keys()) {
    if (keys.includes(key.toLowerCase()) && key !== key.toLowerCase()) return null;
  }
  if (!keys.every(key => input.getAll(key).length === 1)) return null;

  const [source, medium, campaign, content] = keys.map(key => input.get(key));
  const flight = source === 'google' && campaign.startsWith('b23-google-')
    ? campaign.replace(/-(?:at|au|be|ca|ch|de|dk|es|fi|fr|gb|ie|it|nl|no|nz|se|us)$/, '')
    : campaign;
  const campaigns = [
    ['google', 'cpc', 'b23-google-obsidian-mcp', ['folder-both-01', 'folder-claude-01']],
    ['google', 'cpc', 'b23-google-collab-dec26', ['collab-history-01']],
    ['google', 'cpc', 'b23-google-brand-dec26', ['brand-history-01']],
    ['google', 'cpc', 'b23-google-starter-dec26', ['obsidian-team-01']],
    ['google', 'cpc', 'b23-google-share-dec26', ['share-folder-01']],
    ['google', 'cpc', 'b23-google-sync-dec26', ['host-sync-01']],
    ['google', 'cpc', 'b23-google-ai-dec26', ['claude-notes-01']],
    ['google', 'cpc', 'b23-google-generic-dec26', ['generic-obsidian-01']],
    ['reddit', 'paid-social', 'b23-collab-reddit-dec26', ['c1-collab-dec26']],
    ['reddit', 'paid-social', 'b23-obsidian-mcp-reddit', ['obsidian-folder-01', 'obsidian-network-01']],
    ['x', 'paid-social', 'b23-x-collab-dec26', ['c1-collab-dec26']],
    ['x', 'paid-social', 'b23-x-mcp-dec26', ['d21', 'd26', 'r64', 'd31-4']],
    ['x', 'paid-social', 'b23-x-obsidian-mcp', ['obsidian-folder-01', 'obsidian-network-01']],
    ['x', 'paid-social', 'b23-x-starter-dec26', ['c1-starter-dec26']],
    ['linkedin', 'paid-social', 'b23-linkedin-starter-dec26', ['team-01']],
    ['chatgpt', 'paid-chat', 'b23-chatgpt-dec26', [
      'edit-note-01', 'read-note-01', 'handoff-01', 'share-folder-01', 'teams-01',
      'edit-chat-01', 'use-obsidian-01', 'connect-01', 'think-01', 'context-01', 'save-chat-01',
    ]],
    ['google', 'cpc', 'b23-qa-landing-dec26', ['qa-landing-01']],
    // Exact legacy handoffs. Console-only connectors-v1 enrolls visitors in
    // early access and must not be activated from general docs navigation.
    ['reddit', 'paid-social', 'move-context', ['d15-claude', 'd15-chatgpt', 'd15-singularity']],
    ['x', 'paid-social', 'any-ai-v1', ['a1', 'a2', 'a3']],
    ['x', 'paid-social', 'teams-v1', ['b1', 'b2', 'b3']],
    ['chatgpt', 'paid-chat', 'chatgpt-v1', ['chat-01']],
    ['linkedin', 'paid-social', 'obsidian_for_work', ['Ad_1_22Oct2026']],
    ['linkedin', 'paid_social', 'obsidian_for_work', ['Ad_1_22Oct2026']],
  ];
  const registered = campaigns.some(([channel, type, name, creatives]) =>
    channel === source && type === medium && name === flight && creatives.includes(content));
  return registered ? new URLSearchParams(keys.map(key => [key, input.get(key)])) : null;
}

if (typeof module !== 'undefined') module.exports = { paidCampaign };
