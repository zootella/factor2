import {Time, Data, Tag, tickToText, randomBetween, encryptData, cutAfterLast} from '@zootella/ergo'
import {wrapper, sayFloppy, runTests, log, look, Now, parseKeyFile, cutRandomWords, prefix39} from 'icarus'
import {promises as fs} from 'fs'
import path from 'path'
import crypto from 'crypto'
import glob from 'fast-glob'
process.loadEnvFile() // put .env properties on process.env

//      _          _       _                                               _
//  ___| |__  _ __(_)_ __ | | ____      ___ __ __ _ _ __    ___  ___  __ _| |
// / __| '_ \| '__| | '_ \| |/ /\ \ /\ / / '__/ _` | '_ \  / __|/ _ \/ _` | |
// \__ \ | | | |  | | | | |   <  \ V  V /| | | (_| | |_) | \__ \  __/ (_| | |
// |___/_| |_|_|  |_|_| |_|_|\_\  \_/\_/ |_|  \__,_| .__/  |___/\___|\__,_|_|
//                                                 |_|

/*
	a summary of how this script encrypts secrets and generates the shrinkwrap seal wrapper

	./.env.keys           add and edit application defined public keys and sensitive server secrets in one place

	./.env                store secret symmetric encryption key here for Node
	./.dev.vars           and also here for Cloudflare Wrangler to make available to Nitro in Nuxt
	./net23/.env          and also here for Serverless Framework to use locally and deploy to lambda
												and also set it in the Cloudflare dashboard
												icarus using Vite is front-end and correctly can't reach it

	./seal.js             $ npm run seal to generate the next two files:
	./wrapper.txt         first, a file manifest
	./icarus/wrapper.js   from that, hash and date of the manifest, versioning the code
												and including the contents of .env.keys with secrets encrypted with the server symmetric key
	./icarus/level0.js    level0.js imports wrapper.js, adding environment detection, a tick and tag
*/
const pathWrapperTxt = 'wrapper.txt'
const pathWrapperJs = 'icarus/wrapper.js'
const pathReadme = 'README.md' // github.com renders as cover
async function main() {
	let list = await listFiles()
	let properties = await hashFiles(list)
	let manifest = await composeWrapper(properties)
	await affixSeal(properties, manifest)
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})

/*
Several tiers of file exclusion in this project:

(1) .gitignore - Keep out of repository and public GitHub
like node_modules, build artifacts, secrets

(2) listFiles() - Exclude files from wrapper.txt hash manifest
wrapper.txt defines the deployed system's identity
git ignored BUT in wrapper.txt: .env, .env.keys, .dev.vars (secrets are part of identity)
committed to git BUT excluded from wrapper.txt: wrapper.txt, wrapper.js (can't hash themselves)

(3) affixSeal() - Exclude files we don't expect a person to read or code
everything in wrapper.txt, minus binary, generated or automated content
lockfiles, images, and generated reports committed and hashed, but don't count towards metrics about this project's mental weight

additionally, $ yarn wash and $ yarn upgrade-wash have lists of files they delete to start module dependencies afresh
*/

async function listFiles() {
	// list all the files that are a part of this project in its current form; configuration, code, and notes
	let paths = await glob('**/*', {
		dot: true, // include Unix-style hidden files like .hidden
		ignore: [ // exclude these folders and files from getting listed and hashed in wrapper.txt
			'**/.git',
			'**/node_modules',
			// Note we include .env to be hashed in wrapper.txt, while .gitignore critically keeps secrets out of the repository.

			'**/*.d.ts', // TypeScript declaration files; type info for IDEs, no runtime effect; wrangler generates worker-configuration.d.ts
			'**/.wrangler', // Cloudflare tooling in site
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

			'**/.DS_Store', // Mac Finder metadata files; they are everywhere
			'**/.claude', // Claude Code settings; machine-specific tooling, not application

			// Also leave out the files that this script generates; less blockchain-ey, but possible to return to the hash before a change. These absolutely get checked into git, though!
			pathWrapperTxt,
			pathWrapperJs,
			pathReadme,
		],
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

const envKeysFileName = '.env.keys'
async function affixSeal(properties, manifest) {
	// total up the files, counting those that are something we wrote or created, versus everything
	let codeFiles = 0, codeSize = 0, totalFiles = 0, totalSize = 0
	for (let f of properties) {
		totalFiles++
		totalSize += f.size
		if (
			!f.path.endsWith('package-lock.json') && // lockfiles
			!f.path.endsWith('yarn.lock') &&
			!f.path.endsWith('.yaml') && // the lockfile pnpm-lock.yaml and our semantic version report sem.yaml
			!f.path.endsWith('.gif') && // images
			!f.path.endsWith('.jpg') &&
			!f.path.endsWith('.png') &&
			!f.path.endsWith('.woff2') && // fonts
			!f.path.endsWith('.md') && // markdown documents, human-readable and responsible but generated by Claude 🖍
			!f.path.endsWith('grid.js') && // the grid integration suite, hashed as identity but not counted as reader weight; it grows and grows, and gets a different level of scrutiny than code and the unit tests inline beside it
			!f.path.includes('site/size/') && // rollup visualizer reports
			!f.path.startsWith('supabase/')
		) { // CLI scaffolding and applied migration history; the readable schema truth is the SQL() registry in level2 and level3
			codeFiles++
			codeSize += f.size
		}
	}

	// compute the shrinkwrap hash of this version snapshot right now, which is the hash of wrapper.txt
	let hash = Data({array: crypto.createHash('sha256').update(manifest).digest()})

	// encrypt the secrets in .env.keys
	let envKeysContents = await fs.readFile(envKeysFileName, 'utf8')
	let blocks = parseKeyFile(envKeysContents)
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
	o.label = await prefix39(hash) // short human-readable form of the hash, BIP-39 word + 2-3 digits, like "Deci71"
	o.codeFiles = codeFiles
	o.codeSize = codeSize
	o.totalFiles = totalFiles
	o.totalSize = totalSize
	o.secretKeys = 'FujiTracer' + 'S10_' + cutRandomWords(cipherData.base62(), 10, 20) // secrets available only to server bundles
	o.publicKeys = 'FujiTracer' + 'P10_' + cutRandomWords(publicData.base62(), 10, 20) // intentionally, acceptably, and necessarily public factory presets and client side bundle keys, still politely obscured

	await writeWrapper(o) // overwrite wrapper.js, which tells running code the version information like name, date, and hash
	await writeReadme(o) // overwrite the top of README.md with the current disk with this information for github.com
}
