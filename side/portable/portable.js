/*
portable.js, the early warning system for portability: $ pnpm portable, $ pnpm browsers and $ pnpm lambda, in this folder

Code can pass every test on a workstation and still fail to load at a provider, since a development server is Node standing in for the real runtime. This script answers, before a deploy, whether what we're about to ship will load and run on each target.

It runs checks, and each check has planted failures. Each is a small file in the plant folder here, or one change to what a runtime is given, that fails in one known way, like importing a name that isn't there. A check has to pass our real code and catch every plant. A plant that gets through means the check has stopped working, which is the one thing a detector can't tell us about itself, so the plants run every time.

We run this when the work calls for it, like a change to what icarus imports or a new module, and before a deploy; nothing else runs it, and it isn't part of the everyday loop the way the unit tests are. The checks come as separate commands. $ pnpm portable runs the quick ones, which need nothing but this workstation and finish in about fifteen seconds: the linter, a worker in workerd, and the unit tests in workerd and in one browser. $ pnpm browsers runs the unit tests in every browser engine, for the times a difference between engines is the question. $ pnpm lambda runs the Lambda check, which builds what a deploy would send and takes about half a minute, for a session that touches persephone, the handlers, or the packages they use.
*/
import {Time} from '@zootella/ergo'
import {log, look, toss} from 'icarus'
import {spawn} from 'child_process' // The one thing here only Node has: this script's whole job is starting other programs and listening to them.

const here = process.cwd() // this file's folder, where pnpm runs it
const folder_from_root = '/side/portable'
if (!here.endsWith(folder_from_root)) toss('run this in its own folder', {here})
const root = here.slice(0, -folder_from_root.length) // the repository's root, which the checks reach into
const time_limit = 20 * Time.second // How long to wait for one process before giving up on it; a worker answers in about one second.
const time_long = 2 * Time.minute // for a longer step: the Lambda build installing its packages, or a whole run of the unit tests
const time_after_error = 1.5 * Time.second // how long to keep listening after a process prints an error, since an answer may still follow it
const time_retry = Time.second / 10 // how long to wait before asking again something that isn't ready yet

async function main() {
	let which = process.argv[2] // which command asked: nothing for $ pnpm portable, or the name of another
	let checks
	if (!which) checks = [checkLint(), checkWorker(), checkBrowsers(browser_one)] // Each starts now and runs beside the others.
	else if (which == 'browsers') checks = [checkBrowsers(browser_all)]
	else if (which == 'lambda') checks = [checkLambda()]
	else toss('unknown command', {which})
	let lines = (await Promise.all(checks)).flat()

	let report = lines.map(line => `${line.success ? '✅' : '❌'} ${line.name}${line.note ? ': ' + line.note : ''}`)
	let failed = lines.filter(line => !line.success).length
	if (failed > 0) {
		log(...report, '', `❌ ${failed} of ${lines.length} portability checks failed`)
		process.exit(1) // Exit code 1 tells the shell a step failed, stopping any && chain.
	}
	log(...report, '', `✅ ${lines.length} portability checks passed`)
}

// Run a command in a folder and collect everything it prints, as plain text; ends early, by stopping it, once done(output) returns true, a little after failing(output) first returns true, or when the time limit passes.
function run({command, parameters, folder, done, failing, environment, limit = time_limit}) {
	return new Promise(resolve => {
		let output = ''
		let child = spawn(command, parameters, {
			cwd: folder,
			detached: true,
			env: {...process.env, ...environment},
		}) // Detached makes the child the leader of a process group of its own, so stop below can reach the processes it starts.
		function stop() { // Stop the child and everything it started; wrangler starts workerd as processes of its own, which outlive a signal sent to the child alone and keep its output open.
			try {
				process.kill(-child.pid, 'SIGKILL') // A negative id names the whole group.
			} catch (e) {} // The group has already gone, which is what we wanted.
		}
		let timer = setTimeout(stop, limit)
		let timerAfterError
		function hear(data) {
			output += plain(String(data))
			if (done && done(output)) stop()
			else if (failing && !timerAfterError && failing(output)) timerAfterError = setTimeout(stop, time_after_error)
		}
		child.stdout.on('data', hear)
		child.stderr.on('data', hear)
		child.on('error', e => resolve({code: -1, output: output + String(e)})) // The command itself couldn't start.
		child.on('close', code => {
			clearTimeout(timer)
			clearTimeout(timerAfterError)
			stop() // A child that exited by itself may still have left processes behind.
			resolve({code, output})
		})
	})
}

// The linter's placement rules, in .oxlintrc.json, refuse source that can't be portable: a name imported that its source doesn't export, a Node module in icarus, icarus importing persephone, and a name like window or process outside icarus/use-browser.js and icarus/use-node.js. This runs the linter so that a warning fails, where $ pnpm lint only prints one.
// Take out the codes a terminal draws colors from, which wrangler prints even when asked not to, and which split a word like [ERROR] so a search can't find it.
const color_code = new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g') // the escape character, a bracket, numbers, and m; built from the character's number so no invisible character sits in this file
function plain(s) {
	return s.replaceAll(color_code, '')
}

async function checkLint() {
	let r = await run({command: 'pnpm', parameters: ['exec', 'oxlint', '--deny-warnings'], folder: root})
	let success = r.code == 0
	return [{name: 'lint', success, note: success ? '' : '\n' + r.output.trim()}]
}

// worker.js here imports icarus and has to load and answer in workerd. Each plant beside it has to fail there, with the words given here somewhere in what workerd or the bundler said.
const worker_plants = [
	{file: 'stale-import.js', words: 'No matching export'},
	{file: 'page-at-load.js', words: 'document is not defined'},
	{file: 'wasm-at-runtime.js', words: 'Wasm code generation disallowed'},
	{file: 'code-from-text.js', words: 'Code generation from strings disallowed'},
]
async function checkWorker() {
	let lines = [] // One worker at a time: workerd keeps its local state in a database on disk, and two copies starting at once can find it locked.

	let r = await workerd('worker.js')
	lines.push({name: 'worker loads and runs icarus', success: r.success, note: r.success ? '' : r.said})

	for (let plant of worker_plants) {
		r = await workerd('plant/' + plant.file)
		let caught = !r.success && r.said.includes(plant.words)
		let note = ''
		if (r.success) note = 'this planted failure ran without a problem, so the check has stopped catching it'
		else if (!caught) note = `failed, but without the words "${plant.words}": ${r.said}`
		lines.push({name: `worker check catches ${plant.file}`, success: caught, note})
	}

	// The unit tests, the same files $ pnpm test runs in Node, run inside workerd.
	r = await vitestWith('vitest.workerd.js', {})
	lines.push({
		name: 'unit tests pass in workerd',
		success: r.code == 0,
		note: r.code == 0 ? '' : '\n' + r.output.trim(),
	})
	r = await vitestWith('vitest.workerd.js', {PORTABLE_PLANT: 'side/portable/plant/node-only.test.js'}) // and a planted test that passes in Node has to fail there
	let caught = r.code != 0 && r.output.includes('1 failed')
	lines.push({
		name: 'unit tests in workerd catch node-only.test.js',
		success: caught,
		note: caught ? '' : 'this planted test did not fail the way workerd fails it:\n' + r.output.trim(),
	})
	return lines
}

// Run Vitest from the repository's root, where the tests are, with one of the settings files here, which put the tests inside another runtime; extra environment variables reach the settings file.
async function vitestWith(settings, environment) {
	return await run({
		command: 'pnpm',
		parameters: ['exec', 'vitest', 'run', '--config', 'side/portable/' + settings],
		folder: root,
		environment,
		limit: time_long,
	})
}

// Load one worker entry point in workerd, in a process of its own, and say whether it answered success, with what it or the tools said.
async function workerd(entry) {
	// A worker that builds and loads prints one ANSWER line. One that doesn't never answers and never exits, since wrangler waits for an edit to fix it, so an error on the output ends the wait. workerd also prints an error just before the answer when it refuses something a running worker tried, so the wait goes on a moment past the first error.
	let r = await run({
		command: process.execPath,
		parameters: ['workerd.js', entry],
		folder: here,
		done: output => /ANSWER \{.*\}\n/.test(output),
		failing: output => /\[ERROR\]|🚧 Error:/.test(output),
	})
	let line = r.output.split('\n').find(l => l.includes('ANSWER {')) // log puts the time in front of it.
	if (!line) { // The build failed, or workerd refused the bundle as it loaded.
		let errors = r.output.split('\n').map(l => l.trim()).filter(l => /\[ERROR\]|🚧 Error:/.test(l))
		return {success: false, said: errors.join(' ') || r.output.trim() || 'no answer within the time limit'}
	}
	let answer = JSON.parse(line.slice(line.indexOf('ANSWER ') + 'ANSWER '.length))
	if (answer.threw) return {success: false, said: answer.threw} // workerd refused something as the worker ran.
	let body
	try {
		body = JSON.parse(answer.text) // The worker answers in JSON; anything else is workerd's own error page.
	} catch (e) {
		return {success: false, said: `status ${answer.status}: ${answer.text.slice(0, 500)}`}
	}
	if (body.success === true) return {success: true, said: answer.text} // strictly true, since the body came from outside and could hold anything
	return {success: false, said: body.error || answer.text}
}

// The unit tests, the same files $ pnpm test runs in Node, run inside real browsers, which Playwright starts without windows. A page is a target too. One browser shows what code does where there is a page, which is the question this tool is for. The others show where engines differ from one another, a different question, so they have a command of their own.
const browser_one = ['chromium'] // Chrome's engine
const browser_all = ['chromium', 'webkit', 'firefox'] // and Safari's and Firefox's
async function checkBrowsers(browsers) {
	let lines = []
	let said = browsers.join(', ')
	let environment = {PORTABLE_BROWSERS: browsers.join(' ')} // The settings file starts the browsers named here.
	let r = await vitestWith('vitest.browser.js', environment)
	lines.push({
		name: `unit tests pass in ${said}`,
		success: r.code == 0,
		note: r.code == 0 ? '' : '\n' + r.output.trim(),
	})
	r = await vitestWith('vitest.browser.js', {...environment, PORTABLE_PLANT: 'side/portable/plant/node-only.test.js'}) // and a planted test that passes in Node has to fail in every browser
	let caught = r.code != 0 && r.output.includes(`${browsers.length} failed`)
	lines.push({
		name: `unit tests in ${said} catch node-only.test.js`,
		success: caught,
		note: caught ? '' : 'this planted test did not fail in every browser:\n' + r.output.trim(),
	})
	return lines
}

// net23/build.js assembles dist, the files a deploy would send to Lambda, and net23/src/portable.js in it has to load and answer in the image Amazon publishes for the runtime our functions ask for, which Docker runs here on the same kind of chip. Each plant changes what the image sees in one way, and has to fail with the words given here.
const lambda_image = 'public.ecr.aws/lambda/nodejs:22' // Amazon's own image for Node 22 on Amazon Linux, with the program inside it that invokes a handler the way Lambda does
const lambda_expects = {node: 'v22.', platform: 'linux', chip: 'arm64'} // what the function has to find itself running on
const lambda_plants = [
	{
		name: 'a stale import',
		words: 'does not provide an export named',
		mounts: ['-v', here + '/plant/lambda-stale-import.js:/var/task/src/portable.js:ro'], // The planted handler in place of the real one; dist is read only, so a mount can cover a file there and can't add one.
	},
	{
		name: 'the wrong native binary',
		words: 'Could not load the "sharp" module',
		mounts: ['--tmpfs', '/var/task/node_modules/@img/sharp-linux-arm64'], // an empty folder over the binary built for Lambda's platform, as when a build ships the workstation's
	},
	{
		name: 'a file the build left out',
		words: 'Cannot find package',
		mounts: ['--tmpfs', '/var/task/node_modules/twilio'], // an empty folder over a package the handlers reach
	},
]
async function checkLambda() {
	let docker = await run({command: 'docker', parameters: ['info', '--format', '{{.ServerVersion}}'], folder: here})
	if (docker.code != 0) {
		return [{
			name: 'lambda',
			success: false,
			note: 'Docker Desktop is not running, and this check requires it; start it and run this again',
		}]
	}

	let build = await run({
		command: process.execPath,
		parameters: ['build.js'],
		folder: root + '/net23',
		limit: time_long,
	})
	if (build.code != 0) return [{name: 'lambda build assembles dist', success: false, note: '\n' + build.output.trim()}]

	let lines = []
	let r = await lambda({mounts: []})
	let success = r.success
	let note = success ? '' : r.said
	if (success) { // It ran; make sure it ran on what a deploy asks for.
		let o = JSON.parse(r.said)
		let right = o.node.startsWith(lambda_expects.node)
		if (o.platform != lambda_expects.platform) right = false
		if (o.chip != lambda_expects.chip) right = false
		if (!right) {
			let asked = `${lambda_expects.node} ${lambda_expects.platform} ${lambda_expects.chip}`
			success = false
			note = `ran on ${o.node} ${o.platform} ${o.chip}, not ${asked}`
		}
	}
	lines.push({name: 'lambda loads and runs icarus and persephone', success, note})

	for (let plant of lambda_plants) {
		r = await lambda(plant)
		let caught = !r.success && r.said.includes(plant.words)
		note = ''
		if (r.success) note = 'this planted failure ran without a problem, so the check has stopped catching it'
		else if (!caught) note = `failed, but without the words "${plant.words}": ${r.said}`
		lines.push({name: `lambda check catches ${plant.name}`, success: caught, note})
	}
	return lines
}

// Invoke the handler in net23/dist in Amazon's image, with any extra mounts laid over dist, and say whether it answered success, with what it or the image said.
let lambda_count = 0
async function lambda({mounts}) {
	let name = `portable-${process.pid}-${++lambda_count}` // a name for the container, so we can ask for its port and stop it
	let start = await run({
		command: 'docker',
		parameters: [
			'run',
			'--detach',
			'--rm',
			'--name',
			name,
			'--publish',
			'127.0.0.1::8080', // The image listens on 8080; Docker picks a free port on this machine to lead to it.
			'-v',
			root + '/net23/dist:/var/task:ro', // dist where Lambda puts a function's files, and read only, as they are there
			'-v',
			'/dev/null:/var/task/.env:ro', // Nothing where the environment file is: the build copies it into dist for the deploy tool to read, the package sent to Lambda never holds it, and it has a secret in it, so the container doesn't get to see it.
			...mounts,
			lambda_image,
			'src/portable.handler', // the file and the name it exports, as a function's settings give them
		],
		folder: here,
	})
	if (start.code != 0) return {success: false, said: start.output.trim()}
	try {
		let mapped = await run({command: 'docker', parameters: ['port', name, '8080'], folder: here}) // prints an address like 127.0.0.1:55001
		let port = mapped.output.trim().split(':').pop()
		let address = `http://127.0.0.1:${port}/2015-03-31/functions/function/invocations` // Where Amazon's emulator in the image listens; a POST there invokes the handler once.
		let text
		for (let i = 0; i < 50 && text === undefined; i++) { // The image takes a moment to start listening.
			try {
				let response = await fetch(address, {method: 'POST', body: '{}'})
				text = await response.text()
			} catch (e) {
				await new Promise(resolve => setTimeout(resolve, time_retry))
			}
		}
		if (text === undefined) return {success: false, said: 'the image never answered'}
		let o
		try {
			o = JSON.parse(text)
		} catch (e) {
			return {success: false, said: text.slice(0, 500)}
		}
		if (o && o.success === true) return {success: true, said: text} // strictly true, since the answer came from outside and could hold anything
		return {success: false, said: (o && (o.error || o.errorMessage)) || text} // error is our handler's own catch, and errorMessage is how the image reports a handler that never loaded.
	} finally {
		await run({command: 'docker', parameters: ['rm', '--force', name], folder: here}) // stop and remove the container, whatever happened above
	}
}

main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
