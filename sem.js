import fs from 'fs'
import yaml from 'yaml'
import semver from 'semver'
import glob from 'fast-glob'
import {Time, takeNumerals, tickToText, textToTick, sayTick} from '@zootella/ergo'
import {log, look, commas, toss, Now} from 'icarus'

/*
sem.js reports on the versions of every module the monorepo declares. It reads the package.json of the root and of each workspace, and pnpm-lock.yaml, asks npm about each module, and writes sem.yaml. It marks a module's version lines with flags. Here's what each flag means, and what to do about it.

Flags on declared:

🏺 Declared release 6+ months earlier than installed (the urn). The version in package.json is an archaeological artifact. You declared ^2.39.8 but you're running 2.94.1 — that old version will never appear again. Action: bump the declared version forward in package.json. Mechanical, low risk, just closing the gap. (ncu does this.)

📌 Exact version pinned (the pushpin). No caret or tilde — you won't get patches automatically. Usually intentional: matching a scaffold's known-good version, or avoiding a specific broken release. Action: check periodically whether the pin is still needed, especially after scaffolding updates.

Flags on installed:

🕰️ Installed version 1+ year old (the mantle clock). Two very different situations with the same signal. A stable utility like is-mobile sitting at 5.0.0 for 16 months is probably done — fine. A dev tool like serverless-offline at 14.4.0 for 14 months is probably expiring — they've moved on. Look and decide which.

🐣 Pre-1.0 version installed (the hatchling). No semver stability guarantee — minor versions can contain breaking changes. For some packages this is genuinely early (pglite 0.3.x), for others it's just convention (sharp 0.34.x, 35M weekly downloads, been pre-1.0 for a decade). Action: know that semver minor = breaking for these packages.

🪦 Installed version marked deprecated on npm (the tombstone). The maintainer is telling you to stop using this version. Action: look for the recommended replacement or upgrade path.

Flags on current:

⏰ Current version 6+ months newer (the alarm clock). There's a newer version within your declared semver range that you're not running. Your lockfile is holding you back. Action: upgrade-wash && install to resolve fresh.

Flags on latest:

🎁 Major new version available (the wrapped present). Breaking changes, intentional decision required. Some major bumps are trivial (dotenv 16→17), others are real work (wagmi 2→3, zod 3→4). Action: evaluate the changelog, test, upgrade.

🩸 Latest tag is behind installed (the blood drop). You're on a version newer than what npm calls "latest" — typically because you installed from a @next or prerelease tag. They already made the version you're running; the question is whether they'll promote it to stable, or you're riding a prerelease channel indefinitely. Action: watch the project, decide if you're comfortable on that channel.
*/

// flags on declared
const note_old_declared = '🏺 Declared release 6+ months earlier than installed'
const duration_old_declared = 6 * Time.month
const note_exact_pin = '📌 Exact version pinned'

// flags on installed
const note_old_installed = '🕰️ Installed version 1+ year old'
const duration_old_installed = Time.year
const note_version_zero = '🐣 Pre-1.0 version installed'
const note_deprecated = '🪦 Installed version marked deprecated on npm'

// flags on current
const note_stale_current = '⏰ Current version 6+ months newer'
const duration_stale_current = 6 * Time.month

// flags on latest
const note_major_available = '🎁 Major new version available'
const note_latest_behind = '🩸 Latest tag is behind installed'

const duration_stale_download_counts = 100 * Time.day // get fresh weekly download counts if our records for a module are more than 100 days old

const date_template = 'YYYYmmmDD' // ergo's sayTick writes a tick with this as a UTC day like "2024sep09"

// say a version with the day npm published it and its age, like "1.2.3 on 2024sep09 5m old"
function formatVersion(version, tick, now) {
	if (!version) return 'not found'
	if (!tick) return version
	let ageMonths = Math.floor((now - tick) / Time.month)
	return `${version} on ${sayTick(tick, date_template)} ${ageMonths}m old`
}

// true when npm's latest is a major version beyond the one installed
function isMajorVersionHigher(installed, latest) {
	if (!installed || !latest) return false
	return semver.major(latest) > semver.major(installed)
}

// A workspace's package.json can declare a dependency that isn't a version on npm at all: another workspace of this monorepo, or a folder on this disk. npm has nothing to say about one, so we leave it out of the report.
function isLocal(declared) {
	return declared.startsWith('workspace:') || declared.startsWith('link:') || declared.startsWith('file:')
}

/*
Each entry under packages in pnpm-workspace.yaml is a glob pattern. It can name one folder, like "icarus" or "side/portable", or many, like "side/*", and an entry that starts with "!" takes folders back out. A folder a pattern matches is a workspace when it holds a package.json.

Folders come back in the order the file lists their patterns, and sorted within one pattern, so the report names them the same way on every run.
*/
function findWorkspaces(patterns) {
	let ignore = ['**/node_modules/**'] // pnpm never looks for a workspace in there
	for (let pattern of patterns) if (pattern.startsWith('!')) ignore.push(pattern.slice(1))

	let folders = []
	for (let pattern of patterns) {
		if (pattern.startsWith('!')) continue
		let matches = glob.sync(pattern, {onlyDirectories: true, ignore}).sort()
		for (let folder of matches) {
			if (fs.existsSync(`${folder}/package.json`) && !folders.includes(folder)) folders.push(folder) // two patterns can match the same folder
		}
	}
	return folders
}

// fetch what the npm registry knows about a module, its versions and when each came out, or null if that doesn't work
async function fetchNpmVersions(name) {
	try {
		let response = await fetch(`https://registry.npmjs.org/${name}`)
		if (!response.ok) return null
		let data = await response.json()
		return {
			versions: Object.keys(data.versions),
			versionsData: data.versions,
			latest: data['dist-tags']?.latest,
			time: data.time || {},
			description: data.description || null,
			homepage: data.homepage || null,
		}
	} catch (e) {
		return null
	}
}

// fetch how many times npm served a module last week, trying again when a request fails, or null if none works
async function fetchDownloads(name, retries = 2) {
	try {
		let response = await fetch(`https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(name)}`, {
			headers: {'User-Agent': 'sem.js dependency checker'},
		})
		if (!response.ok) {
			if (retries > 0) {
				await new Promise(r => setTimeout(r, 500))
				return fetchDownloads(name, retries - 1)
			}
			return null
		}
		let data = await response.json()
		return data.downloads
	} catch (e) {
		if (retries > 0) {
			await new Promise(r => setTimeout(r, 500))
			return fetchDownloads(name, retries - 1)
		}
		return null
	}
}

async function main() {
	// read the sem.yaml the last run wrote, to keep its download counts and the notes written into it
	let previousData = {}
	let previousNotes = {}
	if (fs.existsSync('sem.yaml')) {
		try {
			let parsed = yaml.parse(fs.readFileSync('sem.yaml', 'utf8')) || {}
			previousData = parsed.modules || parsed.details || parsed
			for (let [, entries] of Object.entries(parsed.summary?.notes || {})) {
				for (let [name, note] of Object.entries(entries || {})) {
					previousNotes[name] = note
				}
			}
		} catch (e) {
			// a report we can't parse counts as no report; start fresh
		}
	}

	// read the workspace patterns from pnpm-workspace.yaml, and find the folders they match
	let workspaceConfig = yaml.parse(fs.readFileSync('pnpm-workspace.yaml', 'utf8'))
	let workspaces = findWorkspaces(workspaceConfig.packages || [])

	// list every package.json to read, each with the name the report calls it by
	let sources = [
		{path: 'package.json', name: 'root'},
		...workspaces.map(w => ({path: `${w}/package.json`, name: w})),
	]

	// collect each module once, by name, with its declared range and the sources that declare it; two sources must declare the same range
	let modules = new Map()
	for (let source of sources) {
		let pkg = JSON.parse(fs.readFileSync(source.path, 'utf8'))
		let deps = {...pkg.dependencies, ...pkg.devDependencies}
		for (let [name, ver] of Object.entries(deps)) {
			if (isLocal(ver)) continue // like icarus, a workspace here, which npm doesn't know
			if (modules.has(name)) {
				let existing = modules.get(name)
				if (existing.semver !== ver) {
					let others = existing.sources.join(', ')
					toss(
						`Different declared semver for "${name}": ${others} want ${existing.semver}, ${source.name} wants ${ver}`,
					)
				}
				existing.sources.push(source.name)
			} else {
				modules.set(name, {name, semver: ver, sources: [source.name]})
			}
		}
	}

	// read pnpm-lock.yaml for the version installed to satisfy each declared range
	let lockfile = yaml.parseAllDocuments(fs.readFileSync('pnpm-lock.yaml', 'utf8')).at(-1).toJS() // the lockfile can hold more than one YAML document: when the project pins pnpm, a short document about pnpm itself comes first, and the project's own is last
	let versionMap = new Map()
	for (let [, data] of Object.entries(lockfile.importers || {})) {
		let allDeps = {...data.dependencies, ...data.devDependencies}
		for (let [name, info] of Object.entries(allDeps)) {
			if (info?.specifier && info?.version) {
				let key = `${name}:${info.specifier}`
				// strip the note about peers, so "1.2.3(peer@1.0.0)" becomes "1.2.3"
				let version = info.version.split('(')[0]
				versionMap.set(key, version)
			}
		}
	}

	function getInstalledVersion(name, semver) {
		return versionMap.get(`${name}:${semver}`) || null
	}

	for (let m of modules.values()) {
		m.installed = getInstalledVersion(m.name, m.semver)
	}

	// ask npm about every module at once
	log('Fetching version info from npm registry...')
	let npmData = new Map()
	await Promise.all([...modules.values()].map(async m => {
		let data = await fetchNpmVersions(m.name)
		if (data) npmData.set(m.name, data)
	}))

	// keep the download counts the last report had, reading text like "1,234" back to a number
	function parseOn(s) {
		if (!s) return null
		return textToTick(s)
	}
	let now = Now()
	let downloadsData = new Map()
	for (let m of modules.values()) {
		let prev = previousData[m.name]?.downloads
		if (prev?.weekly != null && prev?.on) {
			let weekly = typeof prev.weekly === 'string' ? parseInt(takeNumerals(prev.weekly)) : prev.weekly
			downloadsData.set(m.name, {weekly, on: parseOn(prev.on)})
		}
	}

	// list the modules that need a download count: those with none first, then those with a stale one, oldest first
	let staleBefore = now - duration_stale_download_counts

	let allNeedsFetch = [...modules.values()]
		.map(m => ({name: m.name, on: downloadsData.get(m.name)?.on || null}))
		.filter(m => !m.on || m.on < staleBefore)
		.sort((a, b) => {
			if (!a.on && b.on) return -1
			if (a.on && !b.on) return 1
			if (!a.on && !b.on) return 0
			return a.on - b.on
		})

	let missing = allNeedsFetch.filter(m => !m.on).length
	let stale = allNeedsFetch.length - missing
	let toFetch = allNeedsFetch.slice(0, 20)

	if (toFetch.length > 0) {
		log(`Download counts: ${missing} missing, ${stale} stale; fetching ${toFetch.length} of ${allNeedsFetch.length}`)
		for (let {name} of toFetch) {
			let weekly = await fetchDownloads(name)
			if (weekly !== null) downloadsData.set(name, {weekly, on: now})
			await new Promise(r => setTimeout(r, 300))
		}
	} else {
		log(`Download counts: ${missing} missing, ${stale} stale`)
	}

	// add what npm said to each module
	for (let m of modules.values()) {
		let npm = npmData.get(m.name)
		if (npm) {
			m.latestInRange = semver.maxSatisfying(npm.versions, m.semver)
			m.latest = npm.latest
			let tick = iso => iso ? new Date(iso).getTime() : null
			m.installedTime = tick(npm.time[m.installed])
			m.currentTime = tick(npm.time[m.latestInRange])
			m.latestTime = tick(npm.time[m.latest])
			m.installedLine = formatVersion(m.installed, m.installedTime, now)
			m.currentLine = formatVersion(m.latestInRange, m.currentTime, now)
			m.latestLine = formatVersion(m.latest, m.latestTime, now)
			m.description = npm.description
			m.homepage = npm.homepage
			m.deprecated = npm.versionsData[m.installed]?.deprecated || null

			// find the lowest version the declared range allows, to show when that one came out
			let declaredBase = semver.minVersion(m.semver)
			if (declaredBase) {
				m.declaredTime = tick(npm.time[declaredBase.version])
				if (m.declaredTime) {
					let ageMonths = Math.floor((now - m.declaredTime) / Time.month)
					m.declaredAge = `on ${sayTick(m.declaredTime, date_template)} ${ageMonths}m old`
				} else {
					// npm has no version like the one package.json declares
					m.declaredAge = `⚠️ ${declaredBase.version} not found on npm`
				}
			}
		}
		m.downloads = downloadsData.get(m.name) || null
		m.note = (m.name in previousNotes) ? previousNotes[m.name] : (previousData[m.name]?.note || null)
	}

	// sort by module name
	let sorted = [...modules.values()].sort((a, b) => a.name.localeCompare(b.name))

	// build each module's entry in the report, and gather the names under each flag for the summary
	let output = {}
	let summary = {
		[note_old_declared]: [],
		[note_exact_pin]: [],
		[note_old_installed]: [],
		[note_version_zero]: [],
		[note_deprecated]: [],
		[note_stale_current]: [],
		[note_major_available]: [],
		[note_latest_behind]: [],
	}

	for (let m of sorted) {
		// the flags to append to each version line
		let declaredNote = ''
		let installedNote = ''
		let currentNote = ''
		let latestNote = ''

		// flags on declared
		if (m.declaredTime && m.installedTime && !isMajorVersionHigher(m.installed, m.latest)) {
			let gap = m.installedTime - m.declaredTime
			if (gap > duration_old_declared) {
				declaredNote += ' ' + note_old_declared
				summary[note_old_declared].push(m.name)
			}
		}
		if (!m.semver.startsWith('^') && !m.semver.startsWith('~')) {
			declaredNote += ' ' + note_exact_pin
			summary[note_exact_pin].push(m.name)
		}

		// flags on installed
		if (m.installedTime && now - m.installedTime > duration_old_installed) {
			installedNote += ' ' + note_old_installed
			summary[note_old_installed].push(m.name)
		}
		if (m.installed && semver.major(m.installed) === 0) {
			installedNote += ' ' + note_version_zero
			summary[note_version_zero].push(m.name)
		}
		if (m.deprecated) {
			installedNote += ' ' + note_deprecated
			summary[note_deprecated].push(m.name)
		}

		// flags on current
		if (m.installedTime && m.currentTime && m.currentTime - m.installedTime > duration_stale_current) {
			currentNote += ' ' + note_stale_current
			summary[note_stale_current].push(m.name)
		}

		// flags on latest
		if (isMajorVersionHigher(m.installed, m.latest)) {
			latestNote += ' ' + note_major_available
			summary[note_major_available].push(m.name)
		}
		if (m.installed && m.latest && semver.lt(m.latest, m.installed)) {
			latestNote += ' ' + note_latest_behind
			summary[note_latest_behind].push(m.name)
		}

		let declaredLine = (m.declaredAge ? `${m.semver} ${m.declaredAge}` : m.semver) + declaredNote

		let entry = {
			homepage: m.homepage || null,
			description: m.description || null,
		}
		if (m.note) entry.note = m.note
		entry.from = m.sources.length === 1 ? m.sources[0] : m.sources
		entry.versions = {
			declared: declaredLine,
			installed: m.installedLine + installedNote,
			current: m.currentLine + currentNote,
			latest: m.latestLine + latestNote,
		}
		entry.downloads = m.downloads ?
			{weekly: commas(m.downloads.weekly), on: tickToText(m.downloads.on)} :
			{weekly: null, on: null}
		output[m.name] = entry
	}

	// leave a flag no module has out of the summary
	let filteredSummary = {}
	for (let [key, mods] of Object.entries(summary)) {
		if (mods.length > 0) filteredSummary[key] = mods
	}

	// group the download counts by how many figures each has
	let downloadsByMagnitude = {}
	sorted
		.filter(m => m.downloads?.weekly != null)
		.sort((a, b) => a.downloads.weekly - b.downloads.weekly)
		.forEach(m => {
			let digits = String(m.downloads.weekly).length
			let group = `${digits} figure`
			if (!downloadsByMagnitude[group]) downloadsByMagnitude[group] = {}
			downloadsByMagnitude[group][m.name] = commas(m.downloads.weekly)
		})

	// group the notes by category, the text before the first colon
	let noteGroups = {}
	for (let m of sorted) {
		let category = 'no note'
		if (m.note) {
			let colon = m.note.indexOf(':')
			category = colon > 0 ? m.note.slice(0, colon).trim() : 'no category'
		}
		if (!noteGroups[category]) noteGroups[category] = {}
		noteGroups[category][m.name] = m.note || null
	}
	// sort the categories by name, and put "no category" and "no note" last
	let categoryOrder = Object.keys(noteGroups).sort((a, b) => {
		let tail = ['no category', 'no note']
		let ai = tail.indexOf(a), bi = tail.indexOf(b)
		if (ai >= 0 && bi >= 0) return ai - bi
		if (ai >= 0) return 1
		if (bi >= 0) return -1
		return a.localeCompare(b)
	})
	let notesSummary = {}
	for (let cat of categoryOrder) notesSummary[cat] = noteGroups[cat]

	let finalOutput = {
		summary: {
			generated: tickToText(now),
			notes: notesSummary,
			...filteredSummary,
			downloads: downloadsByMagnitude,
		},
		modules: output,
	}

	fs.writeFileSync('sem.yaml', yaml.stringify(finalOutput, {lineWidth: 0}))
	log(`Wrote ${sorted.length} modules to sem.yaml`)
}
main().catch(e => {
	log('🚧 Error:', look(e))
	process.exit(1)
})
