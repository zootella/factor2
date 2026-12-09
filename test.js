import {wrapper, sayFloppy, runTests, log, addLogSink, look} from 'icarus'
import {promises as fs} from 'fs'

const [switch_off, switch_on] = [false, true]

async function main() {
	process.loadEnvFile() // load .env to be able to access secrets
	if (switch_off) { // optionally have log() also write to a file
		addLogSink(s => {
			fs.appendFile('test.log', s.trimEnd() + '\n')
		})
	}

	let r1 = await runTests() // Vitest runs the tests; this runs a tool or demonstration in icarus whose noop you changed to test.
	log(sayFloppy(wrapper).disk, r1.message, '')

	if (!r1.success) process.exit(1) // Exit code 1 tells the shell a step failed, stopping any && chain.
}

main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
