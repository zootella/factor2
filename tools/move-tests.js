/*
Move icarus's inline tiny tests into Vitest sidecar files, byte for byte.

Each level file holds its tests inline: top-level test(() => {...}) calls beside the functions they cover, plus noop(() => {...}) blocks, which are tests and demonstrations switched off. This script parses each file with acorn, finds those statements by their exact character ranges, and moves the text unchanged into core.test.js, level0.test.js, and so on. The only edits inside a moved test are at its head: test( gains a blank name, test('', ...), and noop( becomes test.skip('', ...).

A switched-off block that is a tool or a demonstration stays where it is. A tool makes something the developer uses, like new keys, and a demonstration prints something to look at; neither proves anything, so neither belongs in a test file as a skipped test. The source marks each with a comment line that begins with the wrench, directly above the block or above the comment lines that sit on it, and the script leaves any block so marked alone.

Around the move, the script does what keeps the moved text working. It writes an import header for every name the tests read, from the same module the source file got it from. It adds export to private functions the tests call, without adding them to the index.js barrel. The exception is test scaffolding, private helpers that exist only to serve tests, like testCycle: those move with the tests. Telling scaffolding from library code that simply has no caller yet takes judgment, so the scaffolding list below is written out by hand, and the script moves nothing that isn't on it. Comment lines sitting directly above a moved statement, with no blank line between, go with it.

A test has to stand on lines of its own. The script stops if one shares a line with other code.

Run it with --dry-run first to see the plan. A real run refuses to start if any test file already exists, and it checks its own work before writing: every non-blank line of the originals must reappear exactly once across the new source and test files, and the counts of ok, bad, and test calls must match. Those checks can't see a missing import, so run the tests after.
*/

import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import * as acorn from 'acorn'
import * as walk from 'acorn-walk'

const folder = new URL('../icarus/', import.meta.url).pathname
const files = ['core.js', 'level0.js', 'level1.js', 'level2.js', 'level3.js']
const provided = new Set(['test', 'ok', 'bad'])// The test file header supplies these names.
const scaffolding = new Set(['testCycle', 'cycle4648', 'cycle6238'])// Private helpers in core that exist only to serve tests, so they move with them.
const essaysStay = ['RSA vs Elliptic Curve', 'task 📋']// Block comments that sit directly above a test but document the library, so they stay; matched by how their text begins.
function commentText(comment) { return comment.value.trim() }
const toolMark = '//🔧'// A comment line that begins this way marks the switched-off block beneath it as a tool or a demonstration, which stays in the source.
function isTool(s, statement) {// Read up through the comment lines sitting directly on the statement, looking for the mark.
	let start = lineStart(s, statement.start)
	while (start > 0) {
		let previousStart = lineStart(s, start - 1)
		let previous = s.slice(previousStart, start - 1)
		if (!/^\s*\/\//.test(previous)) return false
		if (previous.trim().startsWith(toolMark)) return true
		start = previousStart
	}
	return false
}
const header = `import {test, assert} from 'vitest'`
const alias = `const {ok, throws: bad} = assert// Keep the short names tiny tests used, so test bodies move unchanged.`

let dryRun = process.argv.includes('--dry-run')

function parse(s) { return acorn.parse(s, {ecmaVersion: 'latest', sourceType: 'module'}) }
function lineStart(s, offset) { return s.lastIndexOf('\n', offset - 1) + 1 }
function lineEnd(s, offset) { let i = s.indexOf('\n', offset); return i == -1 ? s.length : i }
function lineNumber(s, offset) { return s.slice(0, offset).split('\n').length }
function isBlank(line) { return line.trim() == '' }

// Walk a subtree and sort its identifiers into names it reads and names it binds. Acorn-walk visits a binding, like a parameter, a declared variable, or a function name, with the type "VariablePattern"; an assignment target also arrives as a pattern, so it counts as a read here.
function namesIn(node) {
	let reads = new Set(), binds = new Set()
	walk.fullAncestor(node, (n, state, ancestors, type) => {
		if (n.type != 'Identifier') return
		if (type == 'Pattern' || type == 'VariablePattern') {
			let assigned = ancestors.some(a => a.type == 'AssignmentExpression' && n.start >= a.left.start && n.end <= a.left.end)
			if (assigned) reads.add(n.name)
			else binds.add(n.name)
		} else {
			reads.add(n.name)
		}
	})
	return {reads, binds}
}

// The names a declaration pattern binds: let a, let {b, c: d}, let [e, ...f], with defaults.
function patternNames(p) {
	if (p.type == 'Identifier') return [p.name]
	if (p.type == 'ObjectPattern') return p.properties.flatMap(q => patternNames(q.type == 'RestElement' ? q.argument : q.value))
	if (p.type == 'ArrayPattern') return p.elements.filter(Boolean).flatMap(patternNames)
	if (p.type == 'AssignmentPattern') return patternNames(p.left)
	if (p.type == 'RestElement') return patternNames(p.argument)
	return []
}

function planFile(file) {
	let s = readFileSync(folder + file, 'utf8')
	let comments = []
	let ast = acorn.parse(s, {ecmaVersion: 'latest', sourceType: 'module', onComment: comments})

	// Top-level names: what the file imports and from where, and what it declares and exports.
	let imports = new Map()// Local name to {source, imported, kind}.
	let declarations = new Map()// Name to {statement, exported}.
	let listedExports = new Set()// Names exported by a separate export {a, b} list.
	for (let st of ast.body) {
		if (st.type == 'ImportDeclaration') {
			for (let sp of st.specifiers) {
				let kind = sp.type == 'ImportDefaultSpecifier' ? 'default' : sp.type == 'ImportNamespaceSpecifier' ? 'namespace' : 'named'
				imports.set(sp.local.name, {source: st.source.value, imported: sp.imported?.name, kind, order: imports.size})
			}
			continue
		}
		let exported = st.type == 'ExportNamedDeclaration'
		let d = exported ? st.declaration : st
		if (exported && !d) { for (let sp of st.specifiers) listedExports.add(sp.local.name); continue }
		if (!d) continue
		let names = []
		if (d.type == 'FunctionDeclaration' || d.type == 'ClassDeclaration') names.push(d.id.name)
		if (d.type == 'VariableDeclaration') for (let v of d.declarations) names.push(...patternNames(v.id))
		for (let name of names) declarations.set(name, {statement: st, exported, names, order: declarations.size})
	}
	for (let name of listedExports) if (declarations.has(name)) declarations.get(name).exported = true

	// The statements that move: tests, and noop blocks that become skipped tests. A noop block marked with the wrench stays.
	let movers = [], tools = []
	for (let st of ast.body) {
		if (st.type != 'ExpressionStatement' || st.expression.type != 'CallExpression') continue
		let callee = st.expression.callee
		if (callee.type != 'Identifier') continue
		let f = st.expression.arguments[0]
		if (callee.name == 'test') movers.push({statement: st, kind: 'test'})
		if (callee.name == 'noop' && f && /Function/.test(f.type)) {
			if (isTool(s, st)) tools.push(st)
			else movers.push({statement: st, kind: 'skip'})
		}
	}

	// Every read outside a set of ranges; used to tell private helpers that production code needs from ones only tests need.
	function readsOutside(ranges) {
		let inside = (offset) => ranges.some(r => offset >= r.start && offset < r.end)
		let reads = new Set()
		walk.fullAncestor(ast, (n, state, ancestors, type) => {
			if (n.type != 'Identifier' || inside(n.start)) return
			if ((type == 'Pattern' || type == 'VariablePattern') && !ancestors.some(a => a.type == 'AssignmentExpression' && n.start >= a.left.start && n.end <= a.left.end)) return
			reads.add(n.name)
		})
		return reads
	}

	// Grow the set of test-only helpers until it stops changing: moving one helper can make another test-only.
	let helpers = new Set()// Statements of private helpers that move with the tests.
	let toExport = new Set()
	while (true) {
		let moving = [...movers.map(m => m.statement), ...helpers]
		let outside = readsOutside(moving)
		let added = false
		toExport = new Set()
		for (let st of moving) {
			let {reads, binds} = namesIn(st.type == 'ExpressionStatement' ? st.expression.arguments[0] : st)
			for (let name of reads) {
				if (binds.has(name) || provided.has(name) || imports.has(name)) continue
				let d = declarations.get(name)
				if (!d || d.exported || helpers.has(d.statement)) continue
				if (outside.has(name) || !scaffolding.has(name)) { toExport.add(name); continue }// Production code uses it, or it's library code tests happen to be the only caller of.
				if (d.names.some(other => other != name && outside.has(other))) throw new Error(`${file}: ${name} shares a declaration with a name production code uses`)
				helpers.add(d.statement); added = true
			}
		}
		if (!added) break
	}

	// Each moving statement becomes a chunk of whole lines, taking the comments directly above it: line comments, and a block comment, unless that block is an essay about the library that only happens to sit above a test.
	let chunks = []
	for (let m of movers) chunks.push({statement: m.statement, kind: m.kind})
	for (let st of helpers) chunks.push({statement: st, kind: 'helper'})
	chunks.sort((a, b) => a.statement.start - b.statement.start)
	for (let c of chunks) {
		let st = c.statement
		c.before = s.slice(lineStart(s, st.start), st.start)
		c.after = s.slice(st.end, lineEnd(s, st.end))
		c.tangled = !isBlank(c.before) || (!isBlank(c.after) && !c.after.trim().startsWith('//'))

		let start = lineStart(s, st.start)
		c.attached = []
		while (start > 0) {
			let previousStart = lineStart(s, start - 1)
			let previous = s.slice(previousStart, start - 1)
			if (!/^\s*\/\//.test(previous)) break
			c.attached.unshift(previous); start = previousStart
		}
		let block = comments.find(k => k.type == 'Block' && start > 0 && k.end == start - 1 && lineStart(s, k.start) == k.start)
		c.essayStays = block && essaysStay.some(prefix => commentText(block).startsWith(prefix))
		if (block && !c.essayStays) {
			c.attached.unshift(commentText(block).split('\n')[0] + ' (block comment)')
			start = block.start
		}
		c.start = start
		c.end = Math.min(lineEnd(s, st.end) + 1, s.length)// Through the newline.
	}
	return {file, s, ast, imports, declarations, movers, tools, helpers, toExport, chunks}
}

// The text a chunk carries into the test file, with the head edit for a test or a skipped test.
function chunkText(plan, c) {
	let {s} = plan
	if (c.tangled) throw new Error(`${plan.file}: the ${c.kind} at line ${lineNumber(s, c.statement.start)} shares a line with other code`)
	let text = s.slice(c.start, c.end)
	if (c.kind == 'helper') return text
	let call = c.statement.expression
	let open = s.indexOf('(', call.callee.end)
	if (s.slice(call.callee.end, open) != '') throw new Error(`${plan.file}: unexpected text between callee and parenthesis at line ${lineNumber(s, open)}`)
	let head = s.slice(c.start, call.callee.start)
	let name = c.kind == 'skip' ? 'test.skip' : 'test'
	return head + name + `('', ` + s.slice(open + 1, c.end)
}

// Edits to the source: remove each chunk's lines, absorb one blank line when the removal leaves two in a row, and add export where tests need it.
function sourceEdits(plan) {
	let {s} = plan
	let edits = []
	for (let c of plan.chunks) {
		let end = c.end
		let previousLine = c.start > 0 ? s.slice(lineStart(s, c.start - 1), c.start - 1) : 'start'
		let nextLine = s.slice(end, lineEnd(s, end))
		if (isBlank(previousLine) && isBlank(nextLine) && end < s.length) end = lineEnd(s, end) + 1
		edits.push({start: c.start, end, text: ''})
	}
	for (let name of plan.toExport) {
		let st = plan.declarations.get(name).statement
		if (!edits.some(e => e.start == st.start && e.text == 'export ')) edits.push({start: st.start, end: st.start, text: 'export '})
	}
	edits.sort((a, b) => a.start - b.start)
	for (let i = 1; i < edits.length; i++) if (edits[i].start < edits[i - 1].end) throw new Error(`${plan.file}: overlapping edits at line ${lineNumber(s, edits[i].start)}`)
	let out = s
	for (let e of [...edits].reverse()) out = out.slice(0, e.start) + e.text + out.slice(e.end)
	return out
}

// The import lines a test file needs, from vitest first, then the file under test, then the rest in the order the source imports them.
function importLines(plan) {
	let needed = new Set()
	let helperNames = new Set([...plan.helpers].flatMap(st => [...plan.declarations.values()].filter(d => d.statement == st).flatMap(d => d.names)))
	for (let c of plan.chunks) {
		let st = c.statement
		let {reads, binds} = namesIn(st.type == 'ExpressionStatement' ? st.expression.arguments[0] : st)
		for (let name of reads) if (!binds.has(name) && !provided.has(name) && !helperNames.has(name)) needed.add(name)
	}
	let self = [], bySource = new Map()
	for (let name of needed) {
		if (plan.imports.has(name)) {
			let i = plan.imports.get(name)
			if (!bySource.has(i.source)) bySource.set(i.source, [])
			bySource.get(i.source).push({name, ...i})
		} else if (plan.declarations.has(name)) {
			self.push({name, order: plan.declarations.get(name).order})
		}
	}
	let lines = [header]
	if (self.length) lines.push(`import {${self.sort((a, b) => a.order - b.order).map(x => x.name).join(', ')}} from './${plan.file}'`)
	let sources = [...bySource.entries()].sort((a, b) => Math.min(...a[1].map(x => x.order)) - Math.min(...b[1].map(x => x.order)))
	for (let [source, list] of sources) {
		list.sort((a, b) => a.order - b.order)
		for (let x of list.filter(x => x.kind == 'default')) lines.push(`import ${x.name} from '${source}'`)
		for (let x of list.filter(x => x.kind == 'namespace')) lines.push(`import * as ${x.name} from '${source}'`)
		let named = list.filter(x => x.kind == 'named').map(x => x.imported == x.name ? x.name : `${x.imported} as ${x.name}`)
		if (named.length) lines.push(`import {${named.join(', ')}} from '${source}'`)
	}
	return lines
}

function testFileText(plan) {
	let text = importLines(plan).join('\n') + '\n' + alias + '\n'
	for (let c of plan.chunks) text += '\n' + chunkText(plan, c)
	return text
}

// Checks that don't trust the range logic above.
function countCalls(source) {
	let counts = {ok: 0, bad: 0, test: 0, skip: 0, noop: 0}
	walk.simple(parse(source), {CallExpression(n) {
		let c = n.callee
		if (c.type == 'Identifier' && c.name in counts) counts[c.name]++
		if (c.type == 'MemberExpression' && c.object.name == 'test' && c.property.name == 'skip') counts.skip++
	}})
	return counts
}
function nonBlankLines(text) { return text.split('\n').filter(line => !isBlank(line)) }
function verify(plan, newSource, testText) {
	let problems = []

	// Every non-blank line of the original reappears exactly once, after undoing the edits we meant to make.
	let undone = nonBlankLines(newSource).map(line => line.replace(/^export (?=(async )?function |let |const |class )/, (m) => {
		let name = line.match(/^export (?:async )?(?:function\*? |let |const |class )([A-Za-z0-9_$]+)/)?.[1]
		return plan.toExport.has(name) ? '' : m
	}))
	let testLines = nonBlankLines(testText).slice(importLines(plan).length + 1).map(line => line.replace(/^test\('', /, 'test(').replace(/^test\.skip\('', /, 'noop('))
	let before = nonBlankLines(plan.s).sort(), after = [...undone, ...testLines].sort()
	let missing = before.filter(line => { let i = after.indexOf(line); if (i == -1) return true; after.splice(i, 1); return false })
	if (missing.length || after.length) problems.push({missing, extra: after})

	// The same number of every call that matters, with each noop block now a skipped test, and no tests left behind in the source.
	let o = countCalls(plan.s), n = countCalls(newSource), t = countCalls(testText)
	let counts = {
		ok: [o.ok, n.ok + t.ok],
		bad: [o.bad, n.bad + t.bad],
		test: [o.test, n.test + t.test],
		noop: [o.noop, n.noop + t.noop + t.skip],
		skip: [plan.movers.filter(m => m.kind == 'skip').length, t.skip],
		leftInSource: [plan.tools.length, topLevelMovers(newSource)],
	}
	for (let [key, [x, y]] of Object.entries(counts)) if (x != y) problems.push(`${key}: ${x} before, ${y} after`)
	return {problems, counts}
}
function topLevelMovers(source) {
	return parse(source).body.filter(st => st.type == 'ExpressionStatement' && st.expression.type == 'CallExpression' && st.expression.callee.type == 'Identifier' &&
		(st.expression.callee.name == 'test' || (st.expression.callee.name == 'noop' && /Function/.test(st.expression.arguments[0]?.type || '')))).length
}

// Plan everything first, so a problem in any file stops the run before anything is written.
if (!dryRun) for (let file of files) if (existsSync(folder + file.replace('.js', '.test.js'))) throw new Error(`${file.replace('.js', '.test.js')} already exists; this script runs once, on files that still hold their tests`)
let results = []
for (let file of files) {
	let plan = planFile(file)
	let newSource = sourceEdits(plan)
	let testText = testFileText(plan)
	parse(newSource); parse(testText)// Both must still parse.
	let check = verify(plan, newSource, testText)
	results.push({plan, newSource, testText, check})
}

for (let {plan, check} of results) {
	let {file, s, chunks, toExport, helpers} = plan
	let tests = chunks.filter(c => c.kind == 'test').length, skips = chunks.filter(c => c.kind == 'skip').length
	console.log(`\n${file}: ${tests} tests, ${skips} skipped, ${plan.tools.length} marked blocks stay, ${helpers.size} helpers move, ${toExport.size} names gain export`)
	for (let st of plan.tools) console.log(`  stays at line ${lineNumber(s, st.start)}: ${s.slice(st.start, lineEnd(s, st.start)).slice(0, 90)}`)
	if (toExport.size) console.log(`  export: ${[...toExport].join(', ')}`)
	for (let c of chunks) {
		let where = `line ${lineNumber(s, c.statement.start)}`
		if (c.kind == 'helper') console.log(`  helper moves at ${where}: ${s.slice(c.statement.start, s.indexOf('\n', c.statement.start)).slice(0, 80)}`)
		for (let line of c.attached) console.log(`  comment moves with ${c.kind} at ${where}: ${line.trim().slice(0, 100)}`)
		if (c.essayStays) console.log(`  essay ends just above ${c.kind} at ${where}, and stays in the source`)
		if (c.kind != 'helper') {
			let {reads} = namesIn(c.statement.expression.arguments[0])
			for (let name of ['test', 'runTests', '_tests']) if (reads.has(name)) console.log(`  WARNING: the ${c.kind} at ${where} reads ${name}, which means something different in a vitest file`)
		}
	}
	console.log(`  counts (before, after): ${Object.entries(check.counts).map(([k, [x, y]]) => `${k} ${x},${y}`).join('  ')}`)
	for (let p of check.problems) console.log(`  PROBLEM: ${typeof p == 'string' ? p : JSON.stringify(p, null, 1).slice(0, 2000)}`)
}

let moved = new Set(results.flatMap(r => [...r.plan.helpers].flatMap(st => [...r.plan.declarations.entries()].filter(([name, d]) => d.statement == st).map(([name]) => name))))
for (let name of scaffolding) if (!moved.has(name)) console.log(`\nWARNING: scaffolding ${name} didn't move; production code may use it, or the name is wrong`)

let problems = results.flatMap(r => r.check.problems)
if (dryRun) {
	console.log(`\ndry run: nothing written`)
} else if (problems.length) {
	console.log(`\nnot written: fix the problems above first`)
	process.exit(1)
} else {
	for (let {plan, newSource, testText} of results) {
		writeFileSync(folder + plan.file, newSource)
		writeFileSync(folder + plan.file.replace('.js', '.test.js'), testText)
	}
	console.log(`\nwritten: ${results.length} source files edited, ${results.length} test files created`)
}
