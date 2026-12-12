import {defineConfig} from 'vitepress'
import taskLists from 'markdown-it-task-lists'
import {readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

// the pages that lead the sidebar, in this order; every other page follows them alphabetically, and the manual opens to the first
const pinned = ['about', 'constitution', 'style', 'portable']

// every page in the manual's folder, read when the server starts, so a page added, renamed or removed shows in the sidebar after a restart
const names = readdirSync(fileURLToPath(new URL('..', import.meta.url)))
	.filter(file => file.endsWith('.md'))
	.map(file => file.slice(0, -'.md'.length))
const order = [...pinned.filter(name => names.includes(name)), ...names.filter(name => !pinned.includes(name)).sort()]
const first = order[0]

export default defineConfig({
	title: 'factor2 Manual', // in the upper left, and after each page's title in the browser tab, like "start2 | factor2 Manual"
	description: 'Our notes, sprintdocs and design documents',

	// the first page is served at the root, so the manual opens straight into it, with no home page of its own; a link to that page from another one is written as / rather than by its file name
	rewrites: {[`${first}.md`]: 'index.md'},

	markdown: {
		config: md => {
			md.use(taskLists) // - [ ] and - [x] as checkboxes, disabled, rather than literal brackets
		},
	},

	vite: {
		server: {
			port: 1996, // our own, so the manual runs beside other projects' dev servers without a clash
			strictPort: true, // and if something else holds it, stop with an error rather than move to the next port, so a bookmark always reaches the manual
		},
	},

	themeConfig: {
		sidebar: [{items: order.map(name => ({text: name, link: name == first ? '/' : `/${name}`}))}],
		outline: 'deep', // the outline on the right lists every level of heading, rather than h2 alone
		search: {provider: 'local'}, // an index built from the pages and searched in the browser, with no outside service
	},
})
