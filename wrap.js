import {Time, Data, tickToText, encryptData, cutAfterLast} from '@zootella/ergo'
import {wrapper, sayFloppy, log, look, Now, parseVault, cutRandomWords, prefix39} from 'icarus'
import {promises as fs} from 'fs'
import crypto from 'crypto'
import glob from 'fast-glob'
process.loadEnvFile() // put .env properties on process.env

/*
wrap.js wraps this version of the project: it gives the version an identity, and packs the project's keys for the running code to carry.

It lists the project's files, hashes each one, and writes the list as wrapper.txt, the manifest. The hash of the manifest is the hash of the version: change one byte of any file on the list, and the version has a new hash. That is the wrapper hash. From it, wrap makes the wrapper label, a short form a person can say and remember, a word and a few digits, which opens the message of the commit that follows.

Then it writes wrapper.js, a module the running code imports, with the project's name, the wrapper hash and label, the time of the wrap, and the counts the diskette shows. wrapper.js also carries the vault. The vault is vault.env, the one place where we add and edit the keys the application defines, public and secret. The public keys go in encoded, for every bundle to read. The secret keys go in encrypted with a symmetric key that stays out of the repository. Wrap reads that key from .env, and each place the code runs is given the same key in that platform's own way of holding a secret. A bundle for the browser never has it, and so can't read the secrets it carries.

Last, wrap draws the diskette at the top of README.md.

Run it with pnpm wrap, which wraps and then runs the tests on what it wrapped.
*/
const pathWrapperTxt = 'wrapper.txt'
const pathWrapperJs = 'icarus/wrapper.js' // in icarus, and not at the root beside wrapper.txt, because the running code imports it: a package's files stay inside its folder, so the package still works where a build copies that folder somewhere else
const pathReadme = 'README.md' // github.com renders as cover

/*
Each list of files in this project asks its own question about a file, and that question decides where a new file belongs.

.gitignore asks whether we keep and share the file. It keeps out what a tool can make again, like node_modules and build output, and the secrets, which must never reach the public repository.

hash_skip, the wrapper hash list, is below, and asks whether the file is part of the system. The purpose of the wrapper hash is to know exactly which version of the project is deployed: where the hash is the same, the system is the same, byte for byte, its secrets included. Wrap hashes every file under the root that hash_skip doesn't match, and lists each in wrapper.txt.
git ignored BUT in wrapper.txt: the files that hold secrets, like .env and the vault, vault.env (secrets are part of identity)
committed to git BUT excluded from wrapper.txt: the files wrap writes, like wrapper.txt and wrapper.js (can't hash themselves), and the manual, our working notes, which change without changing the system and which git versions on its own

size_skip, the wrapper size list, is below that, and asks whether someone taking over the project would have to read the file. The diskette measures the weight of the project to a new owner, a person or an agent: all that we wrote which they must read, understand and answer for before they can change the system safely. That isn't the size of what runs, since the modules we install run and aren't ours to maintain. Code and configuration count, and so do the notes written by hand that sit beside the code. What a tool wrote doesn't count, like a lockfile or a report, and neither does what nobody reads as text, like an image. Documents we draft together in markdown don't count. Tests don't count either: they check the system and aren't the system, and more of them are welcome at any size. The diskette holds that weight against a fixed budget, one floppy disk, so we see growth while it's still small.

So the lists nest. A file can be hashed and not counted, and nothing counts that isn't hashed. Wrap reads neither .gitignore nor any other list of files in the project; each list is its own, written for its own job.

Both lists here are glob patterns, read by fast-glob.
*/

// FindWord FileList: the wrapper hash list, glob patterns wrap excludes from the files it hashes
const hash_skip = [
	'**/.git',
	'**/node_modules',
	// Note we include .env to be hashed in wrapper.txt, while .gitignore critically keeps secrets out of the repository.

	// Some entries here and in the list below are for frameworks and services this project doesn't hold right now, like Nuxt and Supabase. They stay for when one arrives, and are worth checking then against what its build really writes to disk.
	'**/*.d.ts', // TypeScript declaration files; type info for IDEs, no runtime effect; wrangler generates worker-configuration.d.ts
	'**/.wrangler', // Cloudflare tooling, the working files wrangler leaves where a workspace runs it
	'**/.vitest', // screenshots Vitest saves when a test in a browser fails
	'**/.serverless', // Serverless Framework deployment state; net23/.serverless
	'**/.temp', // machine-local tooling state by name; the Supabase CLI caches versions of its hosted services in supabase/.temp, refreshed on connect
	'**/.branches', // Supabase CLI local branch state
	'**/.nuxt', // Nuxt dev server cache; site/.nuxt
	'**/.output', // Nuxt production build; site/.output
	'**/.vite-inspect', // Vite inspector plugin output, site/size/.vite-inspect
	'**/dist', // build output folders; net23/dist from serverless, site/.nuxt/dist (covered by .nuxt/**)
	'net23/size/**', // net23 deployment zips from build.js

	'**/*.diff', // meant to be ephemeral, local, for development, and track changes rather than being part of changes
	'**/diff*.txt',
	'**/*.log',
	'fresh*/**', // folders like fresh1, fresh2 at root; reference scaffolds for comparing dependency versions

	'manual/**', // our notes, sprintdocs and design documents, with the VitePress setup that shows them; they describe the system and aren't part of it

	'**/.DS_Store', // Mac Finder metadata files; they are everywhere
	'**/.claude', // Claude Code settings; machine-specific tooling, not application

	// Also leave out the files that this script generates; less blockchain-ey, but possible to return to the hash before a change. These absolutely get checked into git, though!
	pathWrapperTxt,
	pathWrapperJs,
	pathReadme,
]

// FindWord FileList: the wrapper size list, glob patterns wrap excludes from the code it counts for the diskette
const size_skip = [
	'**/package-lock.json', // lockfiles
	'**/yarn.lock',
	'**/*.yaml', // the lockfile pnpm-lock.yaml and our semantic version report sem.yaml
	'**/*.gif', // images
	'**/*.jpg',
	'**/*.png',
	'**/*.woff2', // fonts
	'**/*.md', // markdown documents, human-readable and responsible but generated by Claude 🖍
	'**/*.test.js', // tests, hashed as identity but not counted: the count watches how much code it takes to make the system work, and more tests are welcome at any size
	'**/site/size/**', // rollup visualizer reports
	'supabase/**', // CLI scaffolding and applied migration history; the readable schema truth is the SQL() registry in level2 and level3
]

async function main() {
	let hashed = await listFiles(hash_skip)
	let counted = await listFiles([...hash_skip, ...size_skip]) // the second list builds on the first
	let properties = await hashFiles(hashed)
	let manifest = await composeWrapper(properties)
	await finishWrapper(properties, manifest, new Set(counted))
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})

async function listFiles(skip) {
	// list all the files that are a part of this project in its current form, configuration, code, and notes, leaving out those a pattern in skip matches
	let paths = await glob('**/*', {
		dot: true, // include Unix-style hidden files like .hidden
		ignore: skip,
	})
	return paths.sort() // alphabetize, unfortunately does not keep folders grouped together like they look in File Manager
}

async function hashFiles(paths) {
	// given the array of paths, make an array of properties with each file sized and hashed
	let properties = []
	for (let path of paths) {
		let contents = await fs.readFile(path)
		let size = contents.length
		let hash = Data({array: crypto.createHash('sha256').update(contents).digest()})
		properties.push({path, size, hash})
	}
	return properties
}

async function composeWrapper(properties) {
	// compose the contents of wrapper.txt, a listing of hashes, paths, and sizes
	let lines = properties.map(p => `${p.hash.base32()} ${p.path}:${p.size}`) // put size after : because it can't be part of a filename on Windows or Mac
	let manifest = lines.join('\n') + '\n'
	await fs.writeFile(pathWrapperTxt, manifest) // write the file to disk
	return manifest // also return the file contents as we'll hash them next
}

async function writeWrapper(o) {
	// write the given object to the file wrapper.js in icarus, ready for running JavaScript code to import
	let {disk} = sayFloppy(o) // generate floppy art
	let f = disk.replace(/\n/g, '\n    ').trimEnd() + '\n  ' // indent 4 spaces for readability
	o.floppy = true // place a marker for it
	let s = `export const wrapper = Object.freeze(${JSON.stringify(o, null, 2)})` // stringify the wrapper object
	s = s.replace('"floppy": true', '"floppy": `' + f + '`') // replace the marker with a readable template literal
	s = s + '\n' // ensure trailing newline
	await fs.writeFile(pathWrapperJs, s)
}

async function writeReadme(o) {
	// write the floppy disk ASCII art to the top of README.md, preserving the rest of the file
	let {disk} = sayFloppy(o)
	let readme = await fs.readFile(pathReadme, 'utf8')
	let lines = readme.split(/\r?\n/)
	let fence1 = lines.findIndex(line => line.trimEnd() == '```')
	let fence2 = lines.findIndex((line, i) => i > fence1 && line.trimEnd() == '```')
	let body = lines.slice(fence2 + 1).join('\n')
	let s = '\n' + '```' + disk + '```' + '\n' + body
	await fs.writeFile(pathReadme, s)
}

const pathVault = 'vault.env' // the vault, every key the application defines, which git ignores
async function finishWrapper(properties, manifest, counted) {
	// total up the files, counting those that are something we wrote or created, versus everything
	let codeFiles = 0, codeSize = 0, totalFiles = 0, totalSize = 0
	for (let f of properties) {
		totalFiles++
		totalSize += f.size
		if (counted.has(f.path)) {
			codeFiles++
			codeSize += f.size
		}
	}

	// compute the wrapper hash of this version snapshot right now, which is the hash of wrapper.txt
	let hash = Data({array: crypto.createHash('sha256').update(manifest).digest()})

	// FindWord VaultSystem: wrap, packing the vault into wrapper.js, its secret keys encrypted with the access key from .env
	let vaultContents = await fs.readFile(pathVault, 'utf8')
	let blocks = parseVault(vaultContents)
	let cipherData = await encryptData(
		Data({base62: cutAfterLast(process.env.ACCESS_K10_SECRET, '_')}), // key data is beyond tracer prefix
		Data({text: blocks.secretBlock}),
	) // Encrypt the secret keys; server code will be able to decrypt them.
	let publicData = Data({text: blocks.publicBlock}) // encode the public keys; client and server code will use them

	// compose contents for the new wrapper.js
	let o = {...wrapper} // start from the existing wrapper to carry forward any extra properties,
	o.tick = tickToText(Now()) // then update properties with new values
	o.local = ((new Date()).getTimezoneOffset()) * Time.minute
	o.hash = hash.base32()
	o.label = await prefix39(hash) // the wrapper label, the short human-readable form of the wrapper hash, BIP-39 word + 2-3 digits, like "Deci71"
	o.codeFiles = codeFiles
	o.codeSize = codeSize
	o.totalFiles = totalFiles
	o.totalSize = totalSize
	// Each tracer below is built from two pieces on purpose. No file of ours then holds a real tracer whole, so when xray searches for one, every hit is a real value and none is the code that made it.
	o.vaultSecret = 'FujiTracer' + 'S10_' + cutRandomWords(cipherData.base62(), 10, 20) // the vault's secret keys, encrypted, which only a server can decrypt
	o.vaultPublic = 'FujiTracer' + 'P10_' + cutRandomWords(publicData.base62(), 10, 20) // the vault's public keys: intentionally, acceptably, and necessarily public factory presets and client side bundle keys, still politely obscured

	await writeWrapper(o) // overwrite wrapper.js, which tells running code the version information like name, date, and hash
	await writeReadme(o) // overwrite the top of README.md with the current disk with this information for github.com
}
