/*
wash.js deletes what installing and building made, so the next `pnpm install` and the next build start clean.

⚠️ The developer alone runs this, by hand, and Claude never does. It deletes whole folders, and nothing brings them back but installing and building again.

  pnpm wash           delete the folders in wash_paths
  pnpm upgrade-wash   those, and the lockfile too, so the next install resolves every version fresh

The lists below are the whole of what it deletes. Each is a plain list of paths within this repository, written out by hand. Nothing here searches for folders or matches a pattern, so reading the lists is a complete audit, and a new workspace gets a new line.

This file imports only what Node has built in, and calls console.log and throws a plain Error where the rest of our code would call icarus's log and toss. It has to: it deletes the node_modules that icarus and ergo load through, and it must still run when a wash stopped halfway and they're gone.
*/

import fs from 'fs'
import path from 'path'
import {execFileSync} from 'child_process'
import {rm} from 'fs/promises'

const root = import.meta.dirname // this file's own folder, the repository's root, so the paths below mean the same thing wherever the command runs from

// FindWord FileList: paths pnpm wash deletes, the folders that installing and building made
const wash_paths = [
	'node_modules', // what pnpm install put here and in each workspace; pnpm install brings them back
	'icarus/node_modules',
	'net23/node_modules',
	'manual/node_modules',
	'side/portable/node_modules',

	'net23/dist', // the files a Lambda function ships, assembled by pnpm build in net23
	'manual/.vitepress/cache', // VitePress's cache, which pnpm local in manual fills again
	'side/portable/.wrangler', // wrangler's working files, from the worker check pnpm portable runs
	'.vitest', // a screenshot Vitest saves when a test in a browser fails
]

// FindWord FileList: one more path pnpm upgrade-wash deletes, the lockfile
const upgrade_paths = [
	'pnpm-lock.yaml', // the versions the last install resolved; git tracks it, and deleting it lets pnpm install choose every version again
]

// throw unless local is a plain path within the repository, written with forward slashes on every platform, like "net23/dist"
function checkInside(local) {
	let plain = path.posix.normalize(local) == local // false for a path that wanders, like "net23/../icarus"
	if (!local || local == '.' || local.startsWith('..') || path.isAbsolute(local) || !plain) {
		throw new Error(`not a plain path within the repository: "${local}"`)
	}
}

// throw if git tracks local or anything in it, since a wash only deletes what installing and building can make again
function checkUntracked(local) {
	let tracked = execFileSync('git', ['ls-files', '--', local], {cwd: root, encoding: 'utf8'})
	if (tracked.trim()) throw new Error(`git tracks "${local}", so wash won't delete it`)
}

/*
Delete the file or folder at local, with everything in it.

On a Mac, Finder can write a new .DS_Store into a folder while we're emptying it, and then the folder isn't empty when Node goes to remove it. With maxRetries, Node's rm empties the folder again and tries once more. It has to be this rm, the one that returns a promise: rmSync takes the same option, and only tries the same removal again without deleting the new file, so it fails every time.
*/
async function remove(local) {
	let target = path.join(root, local)
	if (!fs.existsSync(target)) {
		console.log(`not here  ${local}`)
		return
	}
	await rm(target, {recursive: true, maxRetries: 10, retryDelay: 100})
	console.log(`deleted   ${local}`)
}

async function main() {
	let command = process.argv[2] // nothing for a wash, or "upgrade"
	if (command && command != 'upgrade') throw new Error(`unknown command "${command}"`)
	let upgrade = command == 'upgrade'

	// check every path before deleting anything, so a mistake in a list stops the run with nothing deleted
	for (let local of wash_paths) {
		checkInside(local)
		checkUntracked(local)
	}
	for (let local of upgrade_paths) checkInside(local)

	for (let local of wash_paths) await remove(local)
	if (upgrade) { for (let local of upgrade_paths) await remove(local) }
}
main().catch(e => {
	console.error(e)
	process.exit(1)
})
