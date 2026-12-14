import {defineConfig} from 'vitest/config'
import {wrapper, sayFloppy, log} from 'icarus'

// When every test passes, end the run with the diskette, so we see which wrapper the tests ran on. A run with a failure ends on Vitest's own report of it, and no diskette.
const diskette = {
	onTestRunEnd(modules, errors, reason) { // Vitest calls this as a run ends; reason is "passed", "failed" or "interrupted"
		if (reason == 'passed') log(sayFloppy(wrapper).disk)
	},
}

export default defineConfig({
	test: {
		// FindWord FileList: glob patterns for the test files pnpm test includes
		include: ['icarus/**/*.test.js'], // name the folders that hold tests, rather than letting Vitest search everything under the root
		reporters: ['default', diskette], // Vitest's usual report, and then ours
	},
})
