import {Size} from '@zootella/ergo'
import {log, look} from 'icarus'
import {execFileSync} from 'child_process'

/*
FindWord VaultSystem: xray, the search that confirms each of the vault's secrets is only where it should be 🩻

The fear xray answers: one build makes the code a page runs and the code a server runs, from the same source, and a secret meant for the server gets built into what the page is given. xray.js searches every file under the root, and tells us exactly where each of the vault's traced values is.

  pnpm xray                 audit every tracer against the places we expect it, listed below
  pnpm xray FujiTracerX10   or print the census for any text, here a tracer

A census is the path of each file that holds the text, and how many times. xray never prints what surrounds a hit, so a census is safe to paste and keep. It runs ripgrep, a search tool the workstation needs installed ($ brew install ripgrep), with every filter off, so files git ignores, hidden files, binary files and node_modules are all searched. That reach is the point: a build writes copies of our code through folders of its own, and we look at what it wrote rather than trust our reading of how its framework works.

The search works because the vault's values are made to be found. A traced value begins with a tracer: the word FujiTracer, a code of a letter and a number, and an underscore, with the value after it. This file spells the real tracers in two pieces, the way wrap.js builds them, so that no file of ours holds one assembled and every hit a search finds is a real value. X is the code kept for examples like the one above. No value wears it, so a search for it finds only this essay.

The audit compares what it finds with the list below, which is our map of where each tracer lives. It passes when every tracer is in the places the map names and nowhere else. When it fails, either a build put a value somewhere it shouldn't be, and we fix the build, or the map is behind what we now understand, and we add the place with the reason it's acceptable. Either way a person looks and decides.

What a search can't see: inside a compressed archive, like the zip a Lambda build uploads, and a value that a build encoded or compressed along its way.
*/

/*
FindWord FileList: the exact paths and folders where xray expects each of the vault's tracers

A place is a path, one exact file, or a folder, one exact folder whose files a tool names for itself, by hash or at random, so that we can't list them. Either way it is one place we recognize, with the reason beside it, and never a pattern that could match somewhere we haven't looked.

The wrapper's tracers have one more kind of place, diffs: a file at the root whose name ends .diff. The audit sets a hit there aside, printing it without counting it. That holds only for what the wrapper carries, which is encrypted or public and rides in every bundle anyway. The access key or a secret from the vault in a diff is a value written out in the clear, and the audit fails on it like any other stray file.

A place marked always holds its tracer on any workstation set up to work here, so the audit fails if the tracer isn't there. That also proves the search can find something: a search that finds nothing proves nothing. A place not marked always holds the tracer only after a build or a run made it.
*/
const wrapper_places = [ // wherever wrapper.js goes, since it carries both of the vault's blocks
	{path: 'icarus/wrapper.js', always: true}, // where wrap writes it
	{path: 'net23/dist/node_modules/icarus/wrapper.js'}, // the Lambda build's copy of icarus
	{folder: 'node_modules/.vitest-cache'}, // Vitest keeps the modules it transformed, the wrapper among them
	{folder: 'side/portable/.wrangler/tmp'}, // wrangler's bundles of the worker the portability check runs
	{diffs: true}, // a diff at the root, made for review; one that includes wrapper.js holds the wrapper's text, and git ignores it and no build reads it
]
const tracers = [
	{
		code: 'K10',
		name: "the access key, the one key outside the repository, which decrypts the vault's secret keys",
		places: [
			{path: '.env', always: true}, // where wrap, the tests and local code read it
			{path: 'net23/.env', always: true}, // where Serverless Framework reads it to run a function locally
			{path: 'net23/dist/.env'}, // the Lambda build's copy of that file, which stays on this disk: the zip it uploads leaves .env files out
		],
	},
	{code: 'S10', name: "the vault's secret keys, encrypted, as the wrapper carries them", places: wrapper_places},
	{code: 'P10', name: "the vault's public keys, encoded, as the wrapper carries them", places: wrapper_places},
	{
		code: 'E10',
		name: 'one secret inside the vault, the envelope key, as an example of a single value we can follow',
		places: [
			{path: 'vault.env', always: true}, // and nowhere else: a hit outside the vault is that secret, decrypted, in a file
		],
	},
]

// the files under the root that hold text, each as a path and a count of matches, searching really everywhere
function census(text) {
	let result
	try {
		result = execFileSync('rg', [ // ripgrep, https://github.com/BurntSushi/ripgrep
			'-uuu', // disable all default filtering; really search everywhere
			'-F', // fixed string rather than regular expression; a tracer is a literal
			'-c', // count matches per file; the census is paths and counts, so what surrounds a hit never prints
			'--no-messages', // quiet complaints about files that can't be read
			text,
			'.', // search the tree from here; without an explicit path, ripgrep reads piped stdin instead of the disk
		], {
			encoding: 'utf8',
			maxBuffer: 128 * Size.mb, // max size of output ripgrep can return
		})
	} catch (e) { // ripgrep is a program outside our code, and says some ordinary things by exiting with an error
		if (e.status == 1) return [] // ripgrep exits 1 to say no matches
		else if (e.stdout) result = e.stdout // matches found even though some files also errored; take what it found
		else throw e
	}
	return result.split('\n').filter(line => line.length).map(line => {
		let i = line.lastIndexOf(':') // count follows the last colon, so a path containing colons still parses
		return {path: line.slice(0, i).replace(/^\.\//, ''), count: Number(line.slice(i + 1))}
	}).sort((a, b) => a.path.localeCompare(b.path))
}

// print the census for text the person gave, for them to read and judge
function show(text) {
	let files = census(text)
	if (!files.length) {
		log(`clean; "${text}" appears nowhere`)
		return
	}
	let total = 0
	let lines = [`"${text}" appears in:`] // gather the whole census, to log it once under one timestamp
	for (let f of files) {
		total += f.count
		lines.push(`${f.count} in "${f.path}"`)
	}
	lines.push(`${total} in ${files.length} files`)
	let zip = 'net23/dist/.serverless/net23.zip'
	lines.push(
		`A search can't see into a compressed archive like the Lambda zip, so stream that separately, like $ unzip -p ${zip} | rg -F -c "${text}"`,
	)
	log(lines.join('\n'))
}

// search for every tracer and compare what we find with the map above; true when all of it is as the map says
function audit() {
	let clean = true
	for (let tracer of tracers) {
		let files = census('FujiTracer' + tracer.code + '_') // assembled only here, in memory
		let lines = [`${tracer.code}, ${tracer.name}`] // gather this tracer's whole report, to log it once under one timestamp

		for (let place of tracer.places) {
			if (place.diffs) continue // not a place a tracer is expected, only one where it's set aside, below
			let here = files.filter(f => inPlace(f.path, place))
			let said = place.path || place.folder + '/'
			if (here.length > 0) {
				let files_note = ''
				if (place.folder) files_note = ` (${here.length} files)` // for a folder, how many of its files hold the tracer
				lines.push(`🔎 expected "${said}"${files_note}`)
			} else if (place.always) {
				lines.push(`❌ missing "${said}" should hold this tracer and doesn't`)
				clean = false
			} else lines.push(`⚪ not there "${said}" which holds it only after a build or a run`)
		}
		for (let f of files) {
			if (tracer.places.some(place => inPlace(f.path, place))) continue
			if (isRootDiff(f.path) && tracer.places.some(place => place.diffs)) {
				lines.push(`📋 set aside "${f.path}" a diff for review, which git ignores and no build reads`)
			} else {
				lines.push(`🚨 unexpected "${f.path}"`)
				clean = false
			}
		}
		log(lines.join('\n'), '')
	}
	return clean
}
function inPlace(path, place) { // true when path is the place's exact file, or a file within the place's exact folder
	if (place.path) return path == place.path
	if (place.folder) return path.startsWith(place.folder + '/')
	return false
}
function isRootDiff(path) { // a diff we made for review, at the root
	return !path.includes('/') && path.endsWith('.diff')
}

async function main() {
	let text = process.argv[2]
	if (text) {
		show(text)
		return
	}
	let clean = audit()
	if (clean) log('✅ clean: every tracer is where the map says, and nowhere else')
	else {
		let advice =
			'look at each line marked 🚨 or ❌ above; then fix the build that put a value there, or add the place to the map in xray.js with its reason'
		log(`🚨 not clean: ${advice}`)
		process.exit(1)
	}
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
