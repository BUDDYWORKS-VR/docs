import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import type { SidebarEntry, SidebarGroup } from '@astrojs/starlight/route-data';

// Discord unfurls links into a Components V2 message when the page carries
// <script id="discord:component-embed" type="application/json">. Same format
// as repo.buddyworks.wtf. Component types: 17 container, 10 text display,
// 9 section, 11 thumbnail, 14 separator, 1 action row, 2 button (style 5 = link).

const ACCENT = 0xfdda0d;
const THUMBNAIL = 'https://buddyworks.wtf/assets/images/favicon.png';
const VCC_URL = 'https://repo.buddyworks.wtf/?addVPM';
const DISCORD_URL = 'https://discord.buddyworks.wtf';
const MAX_SENTENCES = 2;
const EXCERPT_MAX = 240;

/**
 * Pull a short prose preview out of a page's Markdown/MDX source: skips imports,
 * headings, images, asides and code, keeps inline formatting Discord understands.
 */
function excerpt(source: string): string {
	const text = source
		.replace(/```[\s\S]*?```/g, '')
		.replace(/^:::[\s\S]*?^:::\s*$/gm, '')
		.replace(/<Aside[\s\S]*?<\/Aside>/g, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<Card[^>]*\btitle="([^"]*)"[^>]*>/g, '\n\n**$1:** ')
		.replace(/<\/?[A-Za-z][^>]*>/g, '') // other components / HTML tags, keep inner text
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); // links -> their text

	const blocks = text
		.split(/\n\s*\n/)
		.map((block) =>
			block
				.split('\n')
				.map((line) => line.trim())
				.filter((line) => line && !/^(import|export)\s/.test(line) && !line.startsWith('|'))
				.filter((line) => !line.startsWith('#'))
				// keep list items on their own line, join wrapped prose lines
				.map((line) => line.replace(/\s*\\$/, '')) // markdown hard-break backslash
				.reduce((acc, line) => (/^([-*]|\d+\.)\s/.test(line) || !acc ? `${acc}${acc ? '\n' : ''}${line}` : `${acc} ${line}`), ''),
		)
		.filter(
			(block) =>
				block &&
				!/^[*_][^*_].*[*_]$/.test(block) && // italic tagline, already shown as the description
				!/^The following pages/i.test(block) && // intro-page filler
				!(block.length < 30 && !/[.!?:~]$/.test(block)), // leftover button labels like "Gumroad VPM"
		);

	// Only plain prose: no list items, no "**Term:** ..." definitions or cards.
	const prose = blocks
		.flatMap((block) => block.split('\n'))
		.filter((line) => !/^([-*]|\d+\.)\s/.test(line) && !line.startsWith('**'));

	// One or two sentences; stop before a sentence that only leads into a list.
	const sentences = prose.flatMap((line) => line.split(/(?<=[.!?~:])\s+(?=[A-Z"*(])/));
	let out = '';
	for (const sentence of sentences.slice(0, MAX_SENTENCES)) {
		if (sentence.trimEnd().endsWith(':')) break;
		if (out && (out.length + sentence.length > EXCERPT_MAX || !/[.!?~]$/.test(sentence.trim()))) break;
		out += (out ? ' ' : '') + sentence.trim();
	}
	if (out.length <= EXCERPT_MAX) return out;
	return `${out.slice(0, out.lastIndexOf(' ', EXCERPT_MAX)).trim()}…`;
}

/** Find the sidebar group (e.g. "Poses Extension") that contains the current page. */
function findGroup(entries: SidebarEntry[], parent?: SidebarGroup): SidebarGroup | undefined {
	for (const entry of entries) {
		if (entry.type === 'link' && entry.isCurrent) return parent;
		if (entry.type === 'group') {
			const found = findGroup(entry.entries, entry);
			if (found) return found;
		}
	}
	return undefined;
}

/** Keep page text from being read as Discord markdown. */
const escapeMd = (text: string) => text.replace(/([*_`~|\\#>[\]])/g, '\\$1');

const linkButton = (label: string, url: string) => ({ type: 2, style: 5, label: label.slice(0, 80), url });

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const site = context.site ?? context.url;
	const pageUrl = new URL(context.url.pathname, site).href;
	const { title, description } = route.entry.data;

	const group = findGroup(route.sidebar);
	// "BUDDYWORKS Poses Extension - Setup" -> "Poses Extension · Setup"
	const heading =
		group && title.startsWith(`BUDDYWORKS ${group.label}`)
			? title.replace(/^BUDDYWORKS\s+/, '').replace(/\s+-\s+/g, ' · ')
			: title;

	// Hand-written `preview:` frontmatter wins, then a splash page's hero tagline,
	// else an excerpt of the page itself.
	const preview =
		route.entry.data.preview ?? route.entry.data.hero?.tagline ?? excerpt(route.entry.body ?? '');

	const body = [description && `**${escapeMd(description)}**`, preview]
		.filter(Boolean)
		.join('\n\n');

	const buttons = [linkButton('📖 Read page', pageUrl)];
	// Only offer "next" within the same product; across groups the label is ambiguous.
	const next = route.pagination.next;
	if (next && group?.entries.some((e) => e.type === 'link' && e.href === next.href)) buttons.push(linkButton(`⏭️ ${next.label}`, new URL(next.href, site).href));
	if (group && group.label !== 'Welcome!') buttons.push(linkButton('➕ Add to VCC', VCC_URL));
	buttons.push(linkButton('💬 Discord', DISCORD_URL));

	const breadcrumb = group ? `📖 BUDDYWORKS Docs › ${group.label}` : '📖 Documentation';
	const shortUrl = pageUrl.replace(/^https?:\/\//, '');

	const embed = {
		component: {
			type: 17,
			accent_color: ACCENT,
			components: [
				{ type: 10, content: `-# ${escapeMd(breadcrumb)}\n# ${escapeMd(heading)}` },
				{
					type: 9,
					components: [{ type: 10, content: body || escapeMd(route.siteTitle) }],
					accessory: { type: 11, media: { url: THUMBNAIL } },
				},
				{ type: 14, spacing: 1 },
				{ type: 10, content: `-# 🔗 \`${shortUrl}\`` },
				{ type: 1, components: buttons },
			],
		},
	};

	route.head.push({
		tag: 'script',
		attrs: { id: 'discord:component-embed', type: 'application/json' },
		// Escape "<" so page text can never close the script tag early.
		content: JSON.stringify(embed).replace(/</g, '\\u003c'),
	});
});
