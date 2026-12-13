import {test, assert} from 'vitest'
import {
	Now,
	log,
	sameObject,
	sameArray,
	isExpired,
	cutRandomWords,
	dayToTick,
	parseVault,
	parseVaultBlock,
	lookupKey,
	sameIgnoringCase,
	sameIgnoringTrailingSlash,
	roundDown,
	commas,
	anyIncludeAny,
} from './level0.js'
import {Size, Time, Data, randomBetween, sayTick} from '@zootella/ergo'
const {ok, throws: bad} = assert // Keep the short names tiny tests used, so test bodies move unchanged.

test('', () => {
	ok(sameObject({a: 5, b: 7}, {a: 5, b: 7}))
	ok(!sameObject({a: 5, b: 7}, {a: 5, b: 8})) // different value
	ok(!sameObject({a: 5, b: 7}, {a: 5})) // missing key

	ok(!sameObject({a: 5, b: 7}, {a: 5, b: undefined}))
	ok(!sameObject({a: 5, b: undefined}, {a: 5, b: 7}))

	// Ok, here's the corner case sameObject can't do, but to be really fast we're ok with that.
	ok(!sameObject({a: 5, corner: 9}, {a: 5, b: undefined})) // correct
	ok(sameObject({a: 5, b: undefined}, {a: 5, corner: 9})) // incorrect, absent b in o2 matches undefined value in o1

	ok(sameArray([2, 4, 6, 8], [2, 4, 6, 8]))
	ok(!sameArray([2, 4, 6, 8], [2, 4, 7, 8])) // different value
	ok(!sameArray([2, 4, 6, 8], [2, 4, 6])) // different length
})

const [switch_off, switch_on] = [false, true]

test('', () => {
	ok(!isExpired(Now() + Time.second))
	ok(isExpired(Now() - Time.second)) // normal use

	if (switch_off) { // manually confirm these all throw
		let o = {}
		ok(isExpired(o?.expiration))
		ok(isExpired())
		ok(isExpired(undefined))
		ok(isExpired(null))
		ok(isExpired(false)) // different kinds of not there
		ok(isExpired(true))
	}
})

test.skip('', () => {
	let l = randomBetween(10, Size.kb)
	let s = Data({random: l}).base62()
	let w = cutRandomWords(s, 10, 20)
	log(w)
	ok(w.replaceAll(' ', '') == s) // round trip, remove spaces and confirm we get the original back
})

test('', () => {
	let t1 = 1744387476267 // tick within a day
	let t2 = 1744329600000 // tick at the start of that day
	let s = '2025apr11'
	ok(sayTick(t1, 'YYYYmmmD') == s)
	ok(sayTick(t2, 'YYYYmmmD') == s)
	ok(dayToTick(s) == t2)
})

test.skip('', () => {
	const durationSeconds = 4
	const spanYears = 30
	let checks = 0
	let now = Now()
	function f() {
		let t1 = randomBetween(now - (spanYears * Time.year), now)
		let s1 = sayTick(t1, 'YYYYmmmD')
		let t2 = dayToTick(s1)
		let s2 = sayTick(t2, 'YYYYmmmD')
		ok(s1 == s2)
	}
	while (Now() < now + (durationSeconds * Time.second)) {
		f()
		checks++
	}
	log(`round tripped ${checks} random dates spanning the past ${spanYears} years in ${durationSeconds} seconds`)
})

test('', () => {
	let contents = `
here's an example vault file
a comment is just a line that *doesn't* begin with double equals!

== key1               == value1
== key1, key2         == value2
== key1, public, page == value3
== key4, public, page == value4`

	let blocks = parseVault(contents)
	ok(blocks.publicBlock.includes('value3') && blocks.publicBlock.includes('value4'))
	ok(blocks.secretBlock.includes('value1') && blocks.secretBlock.includes('value2'))
	ok(!blocks.publicBlock.includes('value1'))
	ok(!blocks.publicBlock.includes('value2')) // important to make sure can't leak!
})

test('', () => {
	let contents = `
== tag1               == value1
== tag2, tag3         == value2
== tag4, public, page == value4
== with space, tag2   == value5`

	let blocks = parseVault(contents)
	let list = parseVaultBlock(blocks.publicBlock + blocks.secretBlock) // fine to just add blocks together because they always end \n

	ok(lookupKey(list, 'tag1') == 'value1') // basic use
	ok(lookupKey(list, 'tag2, tag3') == 'value2') // two tags, both required, order doesn't matter
	ok(lookupKey(list, 'tag3, tag2') == 'value2')
	ok(lookupKey(list, 'tag2, with space') == 'value5') // tags can have spaces, note order still doesn't matter

	ok(!lookupKey(list, 'tag2')) // not found because must specify all identifying tags
	ok(!lookupKey(list, 'tag3'))
	ok(!lookupKey(list, 'tag5')) // not in use at all
})

test('parseVault puts a key in the public block only when its tags say public and say neither secret nor server', () => {
	let blocks = parseVault(`
== a, public         == value1
== b, public, secret == value2
== c, public, server == value3
== d                 == value4
== e, Public         == value5
== publicity         == value6`)

	ok(blocks.publicBlock == '==a,public==value1\n') // the one key a page may have
	for (let v of ['value2', 'value3', 'value4', 'value5', 'value6']) {
		ok(!blocks.publicBlock.includes(v)) // a capital P or a longer word isn't the public tag, and secret or server overrules it
		ok(blocks.secretBlock.includes(v))
	}
})

test('parseVault reads only a line that starts with == and has both tags and a value, and takes every other line as a note', () => {
	let blocks = parseVault([
		'a note about the key below',
		'a note with == marks == inside it',
		' == indented == value1', // one space before the marks makes this a note
		'== == value2', // no tags
		'== tags ==', // no value
		'== tags ==   ',
		'',
		'== real, key == value3',
	].join('\r\n')) // Windows line endings, which leave nothing behind on a value

	ok(blocks.publicBlock == '')
	ok(blocks.secretBlock == '==key,real==value3\n') // tags sorted, spaces trimmed, one line to a key
})

test('a vault value keeps equals signs of its own, through the file and through a block', () => {
	let blocks = parseVault(`
== padded       == abc==
== several      == a==b==c
== spaced       == x == y
== single       == a=b`)
	let list = parseVaultBlock(blocks.secretBlock)

	ok(lookupKey(list, 'padded') == 'abc==') // the way base64 often ends
	ok(lookupKey(list, 'several') == 'a==b==c')
	ok(lookupKey(list, 'spaced') == 'x == y')
	ok(lookupKey(list, 'single') == 'a=b')
})

test('', () => {
	ok(sameIgnoringCase('origin', 'Origin'))
	ok(sameIgnoringTrailingSlash('https://example.com/', 'https://example.com'))
})

// sanity checking this as you use these getting data out of the database
test('', () => {
	function t(x) {
		if (x);
		else ok(false)
	} // if (x) must work
	function f(x) {
		if (x) ok(false)
	} // if (x) must not work

	t(true)
	t([]) // Empty arrays and objects are also true, because the container is there.
	t({})

	f(false)
	f(undefined) // undefined and null are also false
	f(null)

	t('hi') // text is true
	f('') // To your surprise just now, a blank string is false!
})

test('', () => {
	ok(roundDown(10, 3) == 9)
})

test('', () => {
	ok(commas('') == '')
	ok(commas('1234') == '1234')
	ok(commas('12345') == '12,345')
	ok(commas('-50') == '-50')
	ok(commas('-70800') == '-70,800')
})

test('', () => {
	ok(anyIncludeAny(['red green blue'], ['green']))
	ok(!anyIncludeAny(['red green blue'], ['purple']))
	ok(anyIncludeAny(['red green blue'], ['orange', 'Red']))

	ok(!anyIncludeAny(['a b', 'c d'], ['e']))
	ok(anyIncludeAny(['a b', 'c d'], ['e', 'C']))
})
