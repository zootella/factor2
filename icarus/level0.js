import { // from ergo
	Time,
	month_names,
	isString,
	checkInt,
	checkInt0,
	checkInt1,
	cut2,
	randomBetween,
	checkText,
	isText,
	textToInt,
	sayTick,
} from '@zootella/ergo'
import { // from wrapper
	wrapper,
} from './wrapper.js'
import { // from core
	say,
	look,
	defined,
	given,
	int,
	big,
	makePlain,
} from './core.js'

// level0 functions work anywhere JavaScript does (well, current browsers and Node 20+)!



//  _   _               _            _
// | |_(_)_ __  _   _  | |_ ___  ___| |_ ___
// | __| | '_ \| | | | | __/ _ \/ __| __/ __|
// | |_| | | | | |_| | | ||  __/\__ \ |_\__ \
//  \__|_|_| |_|\__, |  \__\___||___/\__|___/
//              |___/

export function noop() {} // no operation, a function that does nothing; a declaration, so core.js can call it while this file and that one are still loading each other

let _passes
const _tests = [] // Presenting, tiny tests! All you need for blissful TDD, and in half a screenful of code.
export function test(f) {
	_tests.push(f)
}
export function ok(assertion) {
	if (assertion) _passes++ // count another passed assertion
	else throw new TestError() // The assertion is false! Throw an exception to get the line number and stop the tests.
}
export function bad(f) { // assert that calling f() throws; useful for testing that invalid input is rejected
	let threw = false
	try {
		f()
	} catch (e) {
		threw = true
	}
	ok(threw)
}
export async function runTests(tests) {
	if (!tests) tests = _tests // default isomorphic test cases if the caller didn't pass in their own

	_passes = 0
	let results = {}
	let t = Now()

	let failure
	for (let i = 0; i < tests.length; i++) {
		try {
			await tests[i]() // run this test to see if it throws, or any call to ok got false
		} catch (e) {
			console.error(e) // also send a red message to the browser inspector
			return {
				success: false,
				time: t,
				error: e,
				message: `${look(e)}\non ${sayStamp(t)}`,
			}
		}
	}
	let duration = Date.now() - t // can't use Now() because grid tests simulated long sleeps 😴
	return {
		success: true,
		time: t,
		passes: _passes,
		tests: tests.length,
		duration: duration,
		message: `✅ ${_passes} assertions in ${tests.length} tests all passed in ${duration}ms on ${sayStamp(t)}`,
	}
}

//  _   _
// | |_(_)_ __ ___   ___
// | __| | '_ ` _ \ / _ \
// | |_| | | | | | |  __/
//  \__|_|_| |_| |_|\___|
//

let _simulationMode
export function enterSimulationMode() {
	_simulationMode = true
}
export function isInSimulationMode() {
	return _simulationMode
}

let _simulationDelay = 0
export function Now() {
	return Date.now() + _simulationDelay
}
export function ageNow(delay) {
	if (!_simulationMode) toss('mode')
	checkInt0(delay)
	_simulationDelay += delay // move the clock forward by delay milliseconds to test expiration
}

// say a tick count like "Fri04:09p39.470s" using the local offset in the wrapper, for logs and staff
export function sayStamp(t) {
	if (!t) return '(not yet)' // don't render 1970jan1 as a time something actually happened
	return sayTick(t - wrapper.local, 'Dddhh12:mmass.ttts') // Offset manually, then say it as UTC; a tick the offset carries back before 1970 throws, as no clock we read gives one.
}

//  _
// | |_ ___  ___ ___
// | __/ _ \/ __/ __|
// | || (_) \__ \__ \
//  \__\___/|___/___/
//

export function toss(message, watch) {
	throw new TossError(message, watch)
} // use like toss('title', {watch1, watch2}) with watch variables for context

class TestError extends Error {
	constructor() {
		super('test')
		this.name = 'TestError' // You have to set this, otherwise it's just "Error".

		if (Error.captureStackTrace) Error.captureStackTrace(this, ok) // omit lines in the stack trace above the call to ok(false)
	}
}
class TossError extends Error { // custom error to identify it's one of ours, and include watch variables
	constructor(message, watch) {
		super(message)
		this.name = 'TossError'

		if (watch) this.watch = watch // the object of named watch variables
		let t = Now()
		this.when = sayStamp(t) // when this happened
		this.tick = t // same tick as a number

		if (Error.captureStackTrace) Error.captureStackTrace(this, toss)
	}
}
export const _customErrorKeys = [ // list the Error properties we expect for look() to find them below
	'name',
	'message',
	'stack',
	'cause', // standard JavaScript Error properties
	'task',
	'watch',
	'when',
	'tick', // our custom additions
	'details',
	'info',
	'metadata', // common additional property names, and ones we might use in the future
] // ttd april2025, even though Error properties are non-enumerable, look() should just use Object.getOwnPropertyNames(e) to find them all, meaning we don't need this white list. do this alongside the better makePlain, and tests for everything

//  _
// | | ___   __ _
// | |/ _ \ / _` |
// | | (_) | (_| |
// |_|\___/ \__, |
//          |___/

export function log(...a) {
	let s = composeLog(...a)
	logTo(console.log, s)
}

function composeLog(...a) {
	let s = '' // compose some nice display text
	if (a.length == 0) { // no arguments, just the timestamp
	} else if (a.length == 1) { // timestamp and the one argument
		s = say(a[0])
	} else { // timestamp and newlines between multiple arguments
		a.forEach(e => {
			s += '\n' + say(e)
		})
	}
	let arrow = s.trimEnd().includes('\n') ? ' ↓' : ' →' // point arrow down if multiple lines below
	return sayStamp(Now()) + arrow + (s.length ? (' ' + s) : '')
}

const logSinks = [] // more places to log, like a function that writes to a file, or a string to show on a page
export function addLogSink(f) {
	logSinks.push(f)
}
export function logTo(sink, s) {
	;[sink, ...logSinks].forEach(f => f(s))
}

//
//   ___ ___  _ __ ___  _ __   __ _ _ __ ___
//  / __/ _ \| '_ ` _ \| '_ \ / _` | '__/ _ \
// | (_| (_) | | | | | | |_) | (_| | | |  __/
//  \___\___/|_| |_| |_| .__/ \__,_|_|  \___|
//                     |_|

// compare two simple objects
// same means same keys and values
// uses triple equals, imagining strings and numbers
// only goes one level deep
export function sameObject(o1, o2) {
	let keys1 = Object.keys(o1)
	let keys2 = Object.keys(o2)
	if (keys1.length != keys2.length) return false

	for (let key of keys1) {
		if (o1[key] !== o2[key]) { // matches missing key in one with undefined value in the other
			return false
		}
	}
	return true
}
// compare two arrays
// same means same length and values
// uses triple equals, imagining strings and numbers
export function sameArray(a1, a2) {
	if (a1.length != a2.length) return false

	for (let i = 0; i < a1.length; i++) {
		if (a1[i] !== a2[i]) {
			return false
		}
	}
	return true
}

















// use when you don't just need if truthy, you really need the type boolean
export function toBoolean(r) {
	return r ? true : false
}
// use like toStringOrBlank(something?.deeper?.maybe) to get the string there or blank--always returns a string!
export function toStringOrBlank(r) {
	return isString(r) ? r : ''
} // Only turns missing into blank; what the string holds is for the caller's next check.






// Is the time now beyond the given tick count expiration date? 🥛 And check we always get a valid number.
export function isExpired(t) { // false if t is in the future, true if t is in the past, toss if t undefined or zero
	checkInt1(t)
	return t < Now()
}
























// split a long string of characters into words so it wraps nicely, none longer than max
export function cutRandomWords(s, min, max) {
	checkText(s)
	checkInt1(min)
	checkInt(max)
	if (max < min) toss('bounds', {min, max})
	let words = [], i = 0
	while (i < s.length) {
		let remaining = s.length - i
		if (remaining <= max) {
			words.push(s.slice(i))
			break
		} // take the rest as final word
		let l = randomBetween(min, max)
		words.push(s.slice(i, i + l))
		i += l
	}
	return words.join(' ')
}
























//      _       _          __                              _
//   __| | __ _| |_ ___   / _| ___  _ __   _ __ ___  _   _| |_ ___
//  / _` |/ _` | __/ _ \ | |_ / _ \| '__| | '__/ _ \| | | | __/ _ \
// | (_| | (_| | ||  __/ |  _| (_) | |    | | | (_) | |_| | ||  __/
//  \__,_|\__,_|\__\___| |_|  \___/|_|    |_|  \___/ \__,_|\__\___|
//

// date for route: t <--> "2002feb2" zone UTC

export function dayToTick(s) { // read a day like "2025apr11" back to the tick that starts it; to write one, ergo's sayTick takes the template YYYYmmmD
	let year = textToInt(s.slice(0, 4))
	if (year < 1970) toss('bounds', {s, year}) // start of the Unix epoch
	let month = month_names.findIndex(name => name.slice(0, 3).toLowerCase() == s.slice(4, 7)) + 1
	if (!month) toss('data', {s}) // January is 1 here, and a name we don't find is 0.
	let day = textToInt(s.slice(7))
	checkInt1(day)
	if (day > 31) toss('data', {s})
	return Date.UTC(year, month - 1, day) // returns a tick count
}

//      _       _          __
//   __| | __ _| |_ ___   / _| ___  _ __   _ __   __ _  __ _  ___
//  / _` |/ _` | __/ _ \ | |_ / _ \| '__| | '_ \ / _` |/ _` |/ _ \
// | (_| | (_| | ||  __/ |  _| (_) | |    | |_) | (_| | (_| |  __/
//  \__,_|\__,_|\__\___| |_|  \___/|_|    | .__/ \__,_|\__, |\___|
//                                        |_|          |___/

// date for page: t -> "2024 May 19 4:20 PM" and "Just now" zone from browser

let _dateFormatters // make date formatters once, and only if we need them
function getDateFormatters() {
	if (!_dateFormatters) {
		_dateFormatters = { // undefined for the browser's local time zone; UTC in worker or lambda
			y: new Intl.DateTimeFormat(undefined, {year: 'numeric'}),
			m: new Intl.DateTimeFormat(undefined, {month: 'short'}),
			d: new Intl.DateTimeFormat(undefined, {day: 'numeric'}),
			w: new Intl.DateTimeFormat(undefined, {weekday: 'short'}),
			t: new Intl.DateTimeFormat(undefined, {hour: 'numeric', minute: 'numeric'}),
		}
	}
	return _dateFormatters
}
function _composeDate(t) {
	let d = new Date(t)
	let f = getDateFormatters()
	return {
		year: f.y.format(d), // like '2024'
		month: f.m.format(d), // like 'May'
		day: f.d.format(d), // like '20'
		weekday: f.w.format(d), // like 'Mon'
		time: f.t.format(d), // like '2:17 PM' or '14:17'
	}
}
export function sayTimePage(t) {
	let p = _composeDate(t)
	return `${p.time}`
}
export function sayWhenPage(t) { // like "2024 May 19 4:20 PM", always in that order, but localized to 12 or 24 hour from browser settings
	let p = _composeDate(t)
	return `${p.year} ${p.month} ${p.day} ${p.time}`
}
export function sayWhenFeed(t, n) { // takes a tick in the past, and the tick right now
	if (!n) n = Now()
	let age = n - t // how long ago t happened, based on the given n now
	let t2 = _composeDate(t)
	let n2 = _composeDate(n)

	if (age < 2 * Time.minute) return 'Just now'
	else if (age < 60 * Time.minute) return `${Math.round(age / Time.minute)}m`
	else if (age < 24 * Time.hour) return `${Math.round(age / Time.hour)}h` // Note that Twitter says 'Yesterday' sometimes, but this function doesn't.
	else if (age < 6 * Time.day) return `${t2.weekday} ${t2.time}`
	else if (t2.year == n2.year) return `${t2.month} ${t2.day}` // same year
	else return `${t2.year} ${t2.month} ${t2.day}` // last year or earlier
}
// 🔧 demonstration: one moment said every way we say a time
noop(() => {
	let t = Now()
	log(`
			${t}     - integer
			${sayStamp(t)}  - sayStamp

			${sayWhenPage(t)}  - sayWhenPage
			${sayWhenFeed(t)}             - sayWhenFeed

			${sayWhenFeed(t - (1 * Time.minute))}     - less than 2 minutes old
			${sayWhenFeed(t - (5 * Time.minute))}           - past hour
			${sayWhenFeed(t - (10 * Time.hour))}          - less than 24 hours old
			${sayWhenFeed(t - (5 * Time.day))}  - a recent day of the week
			${sayWhenFeed(t - (10 * Time.day))}       - earlier this year
			${sayWhenFeed(t - (200 * Time.day))}  - last year
		`)
})
























//  _
// | | _____ _   _ ___
// | |/ / _ \ | | / __|
// |   <  __/ |_| \__ \
// |_|\_\___|\__, |___/
//           |___/

/*
FindWord VaultSystem: the vault file's format, and the functions that read it

The vault is a text file in a format of our own. A line that begins with == is a key, written == tags == value, where the tags are a comma list that names the key and says whether it's public. Every other line is a note. So the file is mostly prose, about where each key came from and how to replace it, written with no comment marks at all.

We weighed the standard formats and kept this one. TOML fit best: a quoted key could hold our tag phrases, and only wrap would need a parser for it. But in TOML, as in dotenv and YAML, the notes are what a writer has to mark, with a # on every line, and our file is more notes than keys. JSON has no comments at all. No other program reads the vault, so a standard format would gain us familiarity and values of several lines, and we don't need those yet. A key whose value won't fit on one line, like a certificate, is the reason to look at TOML again.
*/
function _vaultLine(line) { // the tags and value of one line of the vault file or of a block, or false for a line that isn't a key; a key line starts with == at its very first character
	let c = cut2(line, '==', '==') // cuts at the first two == only, so a value may hold == of its own, as base64 often does at its end
	if (c.found && c.before == '' && isText(c.middle.trim()) && isText(c.after.trim())) {
		return {tags: c.middle.trim(), value: c.after.trim()}
	}
	return false
}
export function parseVault(contents) { // given the contents of the vault file, split and prepare into public and secret blocks
	let o = {publicBlock: '', secretBlock: ''}
	let lines = contents.split(/\r?\n/) // works with both Windows style \r\n and Mac and server style just \n
	for (let line of lines) {
		let k = _vaultLine(line)
		if (k) {
			let t = k.tags.split(',').map(tag => tag.trim()).sort() // array of tags
			let l = `==${t.join(',')}==${k.value}\n` // line composed for block
			if (t.includes('public') && !t.includes('server') && !t.includes('secret')) o.publicBlock += l
			else o.secretBlock += l // everything else is secret, so a key reaches a page only when its tags say exactly that
		}
	}
	return o
}
export function parseVaultBlock(block) { // given a public or secret block of the vault, parse into a list of keys for easy lookups
	let list = []
	let lines = block.split(/\r?\n/)
	for (let line of lines) {
		let k = _vaultLine(line)
		if (k) list.push([k.tags, k.value])
	}
	return list
}
export function lookupKey(list, search) { // look up the value in list from search tags like "tag1, tag2"
	let find = search.split(',').map(tag => tag.trim()).sort()
	for (let [k, v] of list) {
		let tags = k.split(',').map(tag => tag.trim()).sort()
		if (find.length == tags.length && find.every((tag, i) => tag == tags[i])) return v
	}
	return false // not found
}
export function listAllKeyValues(list) {
	return list.map(([k, v]) => v)
} // make an array of just the values

// ttd december2025, you could make this simpler to not split up tags, block double spaces, and only sort public names that end ", public"; you don't need to have tags where you can reverse order, you do want wrap to block setting a duplicate
























//                            _
//  _ __  _ __ ___  _ __ ___ (_)___  ___  ___
// | '_ \| '__/ _ \| '_ ` _ \| / __|/ _ \/ __|
// | |_) | | | (_) | | | | | | \__ \  __/\__ \
// | .__/|_|  \___/|_| |_| |_|_|___/\___||___/
// |_|

// Make a once-at-a-time version g of a given async function f.
// When multiple calls like await g() happen close together, only the first starts f, and they all get the first result when it's ready.
// This is useful for fetch(), where multiple simultaneous calls in can share the same single result.
// Return values and thrown exceptions behave as if you were directly calling f!
export function sequentialShared(f) { // takes f, the async function we want to protect from overlapping calls
	let p = null // current in-flight promise, or null not running; note how p is enclosed in each call to sequentialShared(), not each call to either f or g
	let g = function(...a) { // make g, the wrapper function; use a to pass arguments from outer g to inner f
		if (!p) { // if f is not running already, start it
			p = f(...a).finally(() => { // call f and save its promise
				p = null // after return or throw, execution goes here; reset p to let the next non-overlapping call in
			})
		}
		return p // g returns the in-flight promise, which may be newly created or already pending
	}
	return g // return g, the newly created function this call to sequentialShared() wrapped around f to protect it
}

// Make a once-at-a-time version g of a given async function f.
// When multiple calls like await g() happen close together, each runs f, they don't overlap, they wait in line, each gets its own result.
// This is useful for Turnstile, where a second call should wait for the first to finish before starting its own call afterwards.
export function sequentialSeparate(f) {
	let p = Promise.resolve() // p starts resolved so the first call starts right away
	let g = function(...a) {
		const r = p.then(() => f(...a)) // make a new promise that waits for the previous one to finish
		p = r.catch(() => {}) // update the chain, catch errors so one doesn't break future calls
		// ttd march2025, ok, but should you log these errors? or make the call that requested it, throw it at that guy?
		return r
	}
	return g
}

/*
ttd march2025, maybe
[]refactor promise stuff from door shut into functions here
[]refactor promise stuff from Turnstile component into functions here
[]write generalized tests for these functions, even if they're not automated
*/

















export function sameIgnoringCase(s1, s2) {
	return s1.toLowerCase() == s2.toLowerCase()
}
export function sameIgnoringTrailingSlash(s1, s2) {
	if (s1.endsWith('/')) s1 = s1.slice(0, -1)
	if (s2.endsWith('/')) s2 = s2.slice(0, -1)
	return s1 == s2
}













/*
ttd february2025

write a helper function which takes a hash value
and turns it into text like "user00ff00ff00ff"
this is to show the user in a unique way
we'll use it to show them their browser tag and user tag



*/







// round down integer i to the nearest whole unit of d
export function roundDown(i, d) {
	checkInt0(i)
	checkInt1(d)
	return (Math.floor(i / d)) * d
}









export function commas(s, thousandsSeparator) { // pass comma, period, or leave out to get international ready thin space
	s += '' // turn numbers into strings
	if (!thousandsSeparator) thousandsSeparator = ','
	let minus = ''
	if (s.startsWith('-')) {
		minus = '-'
		s = s.slice(1)
	} // deal with negative numbers
	if (s.length > 4) { // let a group of four through
		s = s.split('').reverse().join('') // reversed
		s = s.match(/.{1,3}/g).join(thousandsSeparator) // grouped reverse
		s = s.split('').reverse().join('') // forward again
	}
	return minus + s
}



export function anyIncludeAny(strings, tags) { // true if any string contains any tag, matching case
	for (let s of strings) {
		if (!isString(s)) continue // If an undefined makes it in here, it's just not a match.
		s = s.toLowerCase()
		for (let t of tags) {
			if (!isText(t)) continue
			if (s.includes(t.toLowerCase())) return true
		}
	}
	return false
}












export function sample1() {
	return 'hello from sample1 in icarus level0'
}
