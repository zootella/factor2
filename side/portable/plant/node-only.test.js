// A planted failure: this test passes in Node, under $ pnpm test's own kind of run, and fails everywhere else. workerd has Node's process and leaves this part of it out, and a browser has no process at all. portable.js runs it in each, to see that the unit tests really are running there.
import {test, assert} from 'vitest'

test('', () => {
	let report = process.report.getReport() // Node's diagnostic report, which only Node makes
	assert.ok(typeof report.header.arch == 'string')
})
