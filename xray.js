import {Size} from '@zootella/ergo'
import {log, look} from 'icarus'
import {execFileSync} from 'child_process'

/*
FindWord VaultSystem: xray, the search that confirms each of the vault's secrets is only where it should be 🩻

xray.js searches every file under the root for a piece of text and prints a census: the path of each file that holds it, and how many times. It never prints what surrounds a hit, so a census is safe to paste and keep. It runs ripgrep, a search tool the workstation needs installed ($ brew install ripgrep), with every filter off, so files git ignores, hidden files, binary files and node_modules are all searched. That reach is the point: a build writes copies of our code through folders of its own, and we check what it wrote rather than trust our reading of how its framework works.

  pnpm xray FujiTracerX10   the text to find, here a tracer

The search works because the vault's values are made to be found. A traced value begins with a tracer: the word FujiTracer, a code of a letter and a number, and an underscore, with the value after it. This file spells the real tracers in two pieces, the way wrap.js builds them, so that no file of ours holds one assembled and every hit a search finds is a real value. The codes:

'FujiTracer' + 'K10_'  the access key, the one key outside the repository, which decrypts the vault's secret keys
'FujiTracer' + 'S10_'  the vault's secret keys, encrypted, as the wrapper carries them
'FujiTracer' + 'P10_'  the vault's public keys, encoded, as the wrapper carries them
'FujiTracer' + 'E10_'  one secret inside the vault, the envelope key, as an example of a single value that can be followed
'FujiTracer' + 'X10_'  no value at all; X is kept for examples like the one above, so a search for it finds only this essay

A person reads the census and judges it, on purpose. What a clean one shows:

K10 is in the .env files on this workstation and in the copy of one that a build leaves in its own folder, and in nothing a build delivers.
S10 and P10 are wherever wrapper.js went: every bundle, and the caches and working folders of the tools that read our code, like a test runner's. A page carries the S10 text and can't decrypt it, since only a server has K10.
E10, or any other value from the vault's secret side, is in vault.env and nowhere else.

A hit anywhere else is the alarm. A diff we made for review can hold the wrapper's text while it exists, and reads as a hit for S10 and P10.

What a search can't see: inside a compressed archive, like the zip a Lambda build uploads, and a value that a build encoded or compressed along its way. The last line printed gives the command that streams the zip through the same search.
*/
async function main() {
	let searchTerm = process.argv[2]
	if (!searchTerm) {
		log('give the text to find, like $ pnpm xray SEARCH_TERM')
		process.exit(1)
	}

	let result
	try {
		result = execFileSync('rg', [ // ripgrep, https://github.com/BurntSushi/ripgrep
			'-uuu', // disable all default filtering; really search everywhere
			'-F', // fixed string rather than regular expression; a tracer is a literal
			'-c', // count matches per file; the census is paths and counts, so what surrounds a hit never prints
			'--no-messages', // quiet complaints about files that can't be read
			searchTerm,
			'.', // search the tree from here; without an explicit path, ripgrep reads piped stdin instead of the disk
		], {
			encoding: 'utf8',
			maxBuffer: 128 * Size.mb, // max size of output ripgrep can return
		})
	} catch (e) { // ripgrep is a program outside our code, and says some ordinary things by exiting with an error
		if (e.status == 1) { // ripgrep exits 1 to say no matches
			log(`clean; "${searchTerm}" appears nowhere`)
			return
		} else if (e.stdout) result = e.stdout // matches found even though some files also errored; take what it found
		else throw e
	}

	let files = result.split('\n').filter(line => line.length).map(line => {
		let i = line.lastIndexOf(':') // count follows the last colon, so a path containing colons still parses
		return {path: line.slice(0, i), count: Number(line.slice(i + 1))}
	}).sort((a, b) => a.path.localeCompare(b.path))

	let total = 0
	for (let f of files) {
		total += f.count
		log(`${(f.count + '').padStart(4)}  ${f.path}`)
	}
	let zip = 'net23/dist/.serverless/net23.zip'
	log(
		`${total} in ${files.length} files; a search can't see into a compressed archive like the Lambda zip, so stream that separately, like $ unzip -p ${zip} | rg -F -c "${searchTerm}"`,
	)
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
