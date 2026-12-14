// The settings portable.js runs the unit tests under, inside workerd: $ pnpm exec vitest run --config side/portable/vitest.workerd.js, at the repository's root
// The tests are the same files $ pnpm test runs in Node. Cloudflare's plugin has Vitest load and run them in workerd instead, so each assertion checks our logic on a worker's engine and APIs.
// A surprise to know about: this is not the workerd a deployed worker gets. The plugin loosens it so Vitest can load tests there, and we've seen it allow what a real worker refuses, like building a function from text, and a call into Node's process that the real one leaves out. So a pass here says our logic is right on a worker, and says nothing about whether a worker can load our code; the worker check answers that, with a real bundle and no test harness.
import {defineConfig} from 'vitest/config'
import {cloudflareTest} from '@cloudflare/vitest-plugin'

// FindWord FileList: glob patterns for the test files the workerd check includes
let include = ['icarus/**/*.test.js']
if (process.env.PORTABLE_PLANT) include = [process.env.PORTABLE_PLANT] // portable.js names one planted test here, to see that a test which can only fail in workerd does.

export default defineConfig({
	plugins: [cloudflareTest({miniflare: {compatibilityDate: '2025-09-27', compatibilityFlags: ['nodejs_compat']}})], // the date and flags wrangler.jsonc here gives the worker check
	define: {'import.meta.client': 'false', 'import.meta.server': 'true'}, // as the site's server build defines them
	test: {
		root: process.cwd(), // the repository's root, where portable.js runs Vitest; said outright, since Vitest would otherwise take this file's folder
		include,
		exclude: [
			'**/node_modules/**', // ergo's own tests are reachable through its link, and they're ergo's to run.
			'icarus/grid.test.js', // The database tests run an in-memory Postgres that only a workstation uses.
		],
	},
})
