/**
 * Shared B23 rules for marketing and docs. Historical and QA tuples are separate.
 * @param {string} source
 * @param {string} medium
 * @param {string} campaign
 * @param {string} content
 * @returns {boolean}
 */
function validPaidLabels(source, medium, campaign, content) {
	const channel =
		(source === 'chatgpt' && medium === 'paid-chat') ||
		(source === 'google' && medium === 'cpc') ||
		((source === 'x' || source === 'reddit' || source === 'linkedin') && medium === 'paid-social');
	if (!channel || typeof campaign !== 'string' || typeof content !== 'string') return false;
	if (campaign.length > 40 || content.length > 40) return false;

	// Either field can select connector onboarding in Console.
	if (campaign.startsWith('b23-reddit-') || /^(?:connectors(?:-|$)|b23-reddit-)/.test(content)) {
		return false;
	}
	let slug;
	if (source === 'reddit') {
		if (campaign === 'b23-collab-reddit-dec26') slug = 'collab';
		else if (campaign.startsWith('b23-') && campaign.endsWith('-reddit'))
			slug = campaign.slice(4, -7);
		else return false;
		if (/^(?:chatgpt|google|x|linkedin)(?:-|$)/.test(slug)) return false;
	} else {
		const prefix = 'b23-' + source + '-';
		if (!campaign.startsWith(prefix) || campaign.endsWith('-reddit')) return false;
		slug = campaign.slice(prefix.length);
	}

	for (const label of [slug, content]) {
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(label) || !/[a-z]/.test(label)) return false;
		if (/[a-f0-9]{24}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/.test(label)) return false;
		if (/\d{7}/.test(label) || label.replace(/\D/g, '').length >= 10) return false;
		// Includes mixed 15-character record IDs, while keeping ordinary words.
		if (
			label.split('-').some((part) => part.length >= 15 && /[a-z]/.test(part) && /\d/.test(part))
		) {
			return false;
		}
		if (
			/(?:^|-)(?:gclid|gbraid|wbraid|twclid|fbclid|msclkid|ttclid|rdt-?cid|li-?fat-?id)/.test(label)
		)
			return false;
		if (/(?:^|-)(?:click|user|session|device|ad|campaign)-?id(?:-|\d|$)/.test(label)) return false;
		if (/(?:^|-)(?:token|secret|password|api-?key|bearer|jwt|placeholder)(?:-|\d|$)/.test(label))
			return false;
	}
	return true;
}

// Shared by the public navigation script and the small, inline docs redirects.
function paidCampaign(search) {
  const input = new URLSearchParams(search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  for (const key of input.keys()) {
    if (keys.includes(key.toLowerCase()) && key !== key.toLowerCase()) return null;
  }
  if (!keys.every(key => input.getAll(key).length === 1)) return null;

  const [source, medium, campaign, content] = keys.map(key => input.get(key));
  const exceptions = [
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
  const accepted = validPaidLabels(source, medium, campaign, content) ||
    exceptions.some(([channel, type, name, creatives]) =>
      channel === source && type === medium && name === campaign && creatives.includes(content));
  return accepted ? new URLSearchParams(keys.map(key => [key, input.get(key)])) : null;
}

if (typeof module !== 'undefined') module.exports = { paidCampaign };
