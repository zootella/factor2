// The settings portable.js runs the unit tests under, inside real browsers: $ pnpm exec vitest run --config side/portable/vitest.browser.js, at the repository's root
// The tests are the same files $ pnpm test runs in Node. Vitest serves them to browsers that Playwright starts without windows, so each assertion checks our logic in an engine a page really has.
import {defineConfig} from 'vitest/config'
import {playwright} from '@vitest/browser-playwright'

// FindWord FileList: glob patterns for the test files the browser check includes, and below, the ones it excludes
let include = ['icarus/**/*.test.js']
if (process.env.PORTABLE_PLANT) include = [process.env.PORTABLE_PLANT] // portable.js names one planted test here, to see that a test which can only fail in a browser does.

let browsers = ['chromium', 'webkit', 'firefox'] // the engines of Chrome, Safari and Firefox
if (process.env.PORTABLE_BROWSERS) browsers = process.env.PORTABLE_BROWSERS.split(' ') // portable.js names the ones to start; without it, all of them.

export default defineConfig({
	define: {'import.meta.client': 'true', 'import.meta.server': 'false'}, // as the site's client build defines them
	test: {
		root: process.cwd(), // the repository's root, where portable.js runs Vitest; said outright, since Vitest would otherwise take this file's folder
		include,
		exclude: [
			'**/node_modules/**', // ergo's own tests are reachable through its link, and they're ergo's to run.
			'icarus/grid.test.js', // The database tests run an in-memory Postgres that only a workstation uses.
		],
		browser: {
			enabled: true,
			headless: true, // No window comes forward.
			provider: playwright(),
			instances: browsers.map(browser => ({browser})),
		},
	},
})
