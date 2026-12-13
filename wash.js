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
import {setTimeout as wait} from 'timers/promises'

const root = import.meta.dirname // this file's own folder, the repository's root, so the paths below mean the same thing wherever the command runs from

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

On a Mac, Finder can write a new .DS_Store into a folder while we're emptying it, and then the folder isn't empty when Node goes to remove it. Node's own maxRetries option doesn't help: it tries again to remove the folder, and never deletes the new file inside. So we start the whole delete over, which finds the new file and deletes it too.
*/
const tries_max = 10 // after this many, stop the wash with Node's error
const tries_pause = 200 // milliseconds between tries, to let Finder finish
async function remove(local) {
	let target = path.join(root, local)
	if (!fs.existsSync(target)) {
		console.log(`not here  ${local}`)
		return
	}
	for (let tries = 1;; tries++) {
		try {
			fs.rmSync(target, {recursive: true})
			break
		} catch (e) {
			if (e.code != 'ENOTEMPTY' || tries == tries_max) throw e // any other trouble, or this one too many times, stops the wash
			await wait(tries_pause)
		}
	}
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
