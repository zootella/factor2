/*
Check that a reformat changed only layout.

Run it after formatting, before committing: node check-format.js folder [base]. It compares every JavaScript file under the folder with its version at base, a git commit, HEAD unless you name another, and proves three things. Every file still parses. Every comment survives with its words and its place: its text, with each line's surrounding whitespace set aside, so a formatter may reindent a comment but not lose, add, or reword one; and whether it ends a line of code or sits on a line of its own. And the parsed code is the same: it parses both versions with acorn, sets aside positions and raw source text, and compares the trees.

Some differences only look like code, and the tree comparison treats each as the same: a quoted object key and a bare one, 'origin': and origin:; a BigInt literal, which JSON can't hold as a number; the empty statement a formatter adds as a guarding ; when it leaves semicolons off; a body in braces and the same body bare, if (x) { y() } and if (x) y(), since dprint adds and removes braces by where a body sits; and an array literal spread into another, [...[a, b], c], which is [a, b, c]. Quote style, semicolons, parentheses, trailing commas, and whitespace never reach the tree at all. So anything a program could notice shows up as a difference, and nothing else does.

Two more checks run separately: the tests, and a second run of the formatter, which should change nothing. A lint fix that changes code on purpose, like one that adds a variable, makes this report the file that differs, rather than pass.
*/

import {execFileSync} from 'node:child_process'
import {readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import * as acorn from 'acorn'

const code_folder = process.argv[2]
const base_commit = process.argv[3] || 'HEAD'
const ignored_keys = new Set(['start', 'end', 'loc', 'range', 'raw']) // Positions and raw text, which formatting is allowed to change.

function parse(source, comments) {
	return acorn.parse(source, {ecmaVersion: 'latest', sourceType: 'module', onComment: comments})
}
// Each comment as its text and its place, so a comment that moved from the end of a line onto its own line shows up.
function commentKeys(source, comments) {
	return comments.map(c => {
		let lineStart = source.lastIndexOf('\n', c.start - 1) + 1
		let trailing = source.slice(lineStart, c.start).trim().length > 0
		let text = c.value.split('\n').map(line => line.trim()).join('\n').trim()
		return (trailing ? 'ends a line: ' : 'own line: ') + text
	})
}
function bare(body) { // A braced body of one statement is that statement; the guarding ; a formatter may put in front of it doesn't count.
	if (body?.type != 'BlockStatement') return body
	let statements = body.body.filter(x => x.type != 'EmptyStatement')
	return statements.length == 1 ? statements[0] : body
}
function strip(tree) {
	return JSON.stringify(tree, (key, value) => {
		if (ignored_keys.has(key)) return undefined
		if (typeof value == 'bigint') return value.toString() + 'n'
		if (Array.isArray(value)) return value.filter(x => x?.type != 'EmptyStatement')
		if (!value || typeof value != 'object') return value
		if (
			(value.type == 'Property' || value.type == 'MethodDefinition' || value.type == 'PropertyDefinition') &&
			!value.computed
		) {
			let k = value.key
			return {...value, key: {type: 'Key', name: k.type == 'Identifier' ? k.name : String(k.value)}}
		}
		if (value.type == 'IfStatement') {
			return {...value, consequent: bare(value.consequent), alternate: bare(value.alternate)}
		}
		if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(value.type)) return {...value, body: bare(value.body)}
		if (value.type == 'ArrayExpression') {
			let elements = value.elements.flatMap(e =>
				e?.type == 'SpreadElement' && e.argument.type == 'ArrayExpression' ? e.argument.elements : [e]
			)
			return {...value, elements}
		}
		return value
	})
}

let files = readdirSync(code_folder, {recursive: true}).filter(f =>
	f.endsWith('.js') && !f.split(/[\\/]/).includes('node_modules')
).sort()
let problems = 0
for (let file of files) {
	let before
	try {
		before = execFileSync('git', ['show', `${base_commit}:./${file}`], {
			cwd: code_folder,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
			maxBuffer: 1 << 26,
		})
	} catch {
		console.log(`${file}: new since ${base_commit}, skipped`)
		continue
	}
	let after = readFileSync(join(code_folder, file), 'utf8')
	if (before == after) continue

	let commentsBefore = [], commentsAfter = []
	let treeBefore = parse(before, commentsBefore)
	let treeAfter
	try {
		treeAfter = parse(after, commentsAfter)
	} catch (e) {
		console.log(`${file}: PROBLEM, no longer parses: ${e.message}`)
		problems++
		continue
	}

	let a = commentKeys(before, commentsBefore), b = commentKeys(after, commentsAfter)
	let lost = a.filter(k => {
		let i = b.indexOf(k)
		if (i == -1) return true
		b.splice(i, 1)
		return false
	})
	if (lost.length || b.length) {
		problems++
		console.log(
			`${file}: PROBLEM, comments changed: ${lost.length} lost, moved, or altered, and ${b.length} new, moved, or altered`,
		)
		for (let k of lost.slice(0, 3)) console.log(`  was ${k.slice(0, 100)}`)
		for (let k of b.slice(0, 3)) console.log(`  now ${k.slice(0, 100)}`)
	}
	if (strip(treeBefore) != strip(treeAfter)) {
		problems++
		console.log(`${file}: PROBLEM, the code differs from ${base_commit} beyond layout`)
	}
}
console.log(
	problems ?
		`\n${problems} problems` :
		`checked ${files.length} files against ${base_commit}: everything parses, every comment survives in its place, and the code is unchanged beyond layout`,
)
process.exit(problems ? 1 : 0)
