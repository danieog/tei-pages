// Builds the list of TEI documents from src/tei, plus light metadata used by the homepage search/filters.

export interface TeiEntry {
	slug: string;            // file name without .xml; also the URL path
	title: string;
	contributors: string[];  // authors + editors
	languages: string[];     // distinct xml:lang codes found in the file
}

const rawFiles = import.meta.glob('./tei/*.xml', {
	query: '?raw',
	import: 'default',
	eager: true,
}) as Record<string, string>;

const clean = (s: string) =>
	s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function extract(xml: string, slug: string): TeiEntry {
	const header = xml.match(/<teiHeader[\s\S]*?<\/teiHeader>/)?.[0] ?? '';

	const titleStmt = header.match(/<titleStmt[\s\S]*?<\/titleStmt>/)?.[0] ?? header;
	const titles = [...titleStmt.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/g)].map(m => clean(m[1]));
	const title = titles.find(Boolean) ?? slug;

	const people = [...titleStmt.matchAll(/<(?:author|editor)\b[^>]*>([\s\S]*?)<\/(?:author|editor)>/g)]
		.map(m => clean(m[1]))
		.filter(Boolean);

	const languages = [...new Set([...xml.matchAll(/xml:lang="([^"]+)"/g)].map(m => m[1].toLowerCase()))];

	return { slug, title, contributors: [...new Set(people)], languages };
}

export const teiEntries: TeiEntry[] = Object.entries(rawFiles)
	.map(([path, xml]) => extract(xml, path.replace(/^.*\/(.+)\.xml$/, '$1')))
	.sort((a, b) => a.title.localeCompare(b.title));

export const teiSlugs: string[] = teiEntries.map(e => e.slug);
