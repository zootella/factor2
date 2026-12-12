// Start one worker in workerd, send it one request, and print its answer; portable.js runs this file in a process of its own, in this folder, for each worker it checks.
import {log, look} from 'icarus'
import {unstable_startWorker} from 'wrangler'

async function main() {
	let worker = await unstable_startWorker({ // wrangler bundles the entry point the way a deploy would, then starts workerd, the runtime Cloudflare runs, with the bundle loaded.
		config: 'wrangler.jsonc',
		entrypoint: `${process.cwd()}/${process.argv[2]}`, // the worker to load, named on the command line as a path from this folder
		dev: {server: {port: 0}, inspector: false, logLevel: 'error'}, // any free port, no debugger, and only errors on the output, which portable.js reads
	})
	let answer
	try {
		let response = await worker.fetch('http://portable/')
		answer = {status: response.status, text: await response.text()}
	} catch (e) { // workerd refused something while the worker ran, like compiling WebAssembly.
		answer = {threw: String(e && e.message || e)}
	}
	log('ANSWER ' + JSON.stringify(answer)) // one line that portable.js looks for
	await worker.dispose()
	process.exit(0)
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
