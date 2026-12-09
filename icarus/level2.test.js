import {test, assert} from 'vitest'
import {
	headerCount,
	headerGet,
	headerGeography,
	headerBrowser,
	brownieGet,
	brownieGetAll,
	brownieRemove,
	brownieSet,
	brownieAdd,
	checkQueryRow,
	isQueryPathKey,
	checkQueryCell,
	_type,
	isQueryTitle,
} from './level2.js'
import {Time, Tag} from '@zootella/ergo'
import {makeText} from './core.js'
import {Now} from './level0.js'
const {ok, throws: bad} = assert // Keep the short names tiny tests used, so test bodies move unchanged.

test('', () => {
	let task = {success: true} // valid simple minimal and used lots of places
	if (task.success) ok(true) // returned as the response body, here's how you check it in the caller

	task = {outcome: 'WrongPassword.'} // didn't set success true
	ok(!task.success) // caller can still check for it
	ok(task.outcome == 'WrongPassword.') // and sort the unhappy path trail we're on, and choose where to go from here
	// None of this involves an exception; we reserve those for truly exceptional cases, user malice and staff mistake, not chaos user.

	let t = Now() // Sometimes you may want to record how long something took.
	// do something that maybe takes some time...
	task.duration = Now() - t // Here's the pattern to use to do that.

	try { // Let's say you're calling a third party API, either their code in our bundle, or HTTP out to their endpoint.
		ok(true) // who knows what can happen in here
	} catch (e) {
		task.error = e
	} // instead of letting their mistake blow up our page, catch and pin the Error object they made
})

test('', () => {
	let o = {name: 'value1', Name: 'value2'} // JavaScript property names are unique case sensitive, so case insensitive collisions like this are possible!
	ok(o.name == 'value1' && o.Name == 'value2')

	ok(0 == headerCount({}, 'Origin'))
	ok(1 == headerCount({origin: 'o1'}, 'Origin'))
	ok(2 == headerCount({referer: 'r1', origin: 'o1', Origin: 'o2'}, 'Origin'))

	ok(null === headerGet({referer: 'r1'}, 'Origin'))
	ok('o1' == headerGet({origin: 'o1'}, 'Origin'))
	ok('o1' == headerGet({ORIGIN: 'o1'}, 'Origin'))
})

test('', () => {
	ok(makeText(headerGeography({headers: {host: 'localhost:3000'}})) == '{}') // no Cloudflare, no geography
	let g = headerGeography({
		headers: {
			host: 'cold3.cc',
			'cf-ipcountry': 'US',
			'cf-ipcity': 'Akron',
			'cf-region-code': 'OH',
			'cf-postal-code': '44301',
		},
	})
	ok(g.country == 'US' && g.city == 'Akron' && g.region == 'OH' && g.postal == '44301')
	ok(!('city' in headerGeography({headers: {host: 'cold3.cc', 'cf-ipcountry': 'US'}}))) // only the country, when that's all Cloudflare knew
})

test('', () => {
	ok(headerBrowser({headers: {host: 'cold3.cc', 'user-agent': 'Mozilla/5.0'}}).agent == 'Mozilla/5.0')
	ok(makeText(headerBrowser({headers: {host: 'cold3.cc'}})) == '{}') // no agent header, no claim
})

test('', () => { // the helpers above, walked with two housemates sharing one letter
	let alice = Tag(), bob = Tag()
	let letter = {notes: []}

	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: alice, secret: 's1'})
	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: bob, secret: 's2'}) // housemates' notes coexist
	ok(letter.notes.length == 2)
	ok(brownieGet(letter, 'Totp.', alice).secret == 's1') // find answers each owner their own
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2')

	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: alice, secret: 's3'}) // set replaces the same owner's note of the same type
	ok(letter.notes.length == 2)
	ok(brownieGet(letter, 'Totp.', alice).secret == 's3')

	brownieRemove(letter, 'Totp.', alice)
	ok(!brownieGet(letter, 'Totp.', alice)) // hers is gone
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2') // his rides on
	brownieRemove(letter, 'Totp.', alice) // dropping again is a harmless no-op
	ok(letter.notes.length == 1)

	// Multiplicity types use add and the plural find: Alice holds two email challenges at once, beside her housemate's phone challenge.
	brownieAdd(letter, {type: 'Email.', expiration: Now() + Time.minute, userTag: alice, tag: 't1'})
	brownieAdd(letter, {type: 'Email.', expiration: Now() + Time.minute, userTag: alice, tag: 't2'})
	brownieAdd(letter, {type: 'Phone.', expiration: Now() + Time.minute, userTag: bob, tag: 't3'})
	ok(brownieGetAll(letter, 'Email.', alice).length == 2) // both of hers, in the order she added them
	ok(brownieGetAll(letter, 'Email.', alice)[0].tag == 't1')
	ok(brownieGetAll(letter, 'Email.', bob).length == 0) // none of his are email
	ok(brownieGetAll(letter, 'Phone.', bob).length == 1)

	let tossed
	tossed = false
	try {
		brownieSet(letter, {type: 'Totp.', userTag: bob})
	} catch (e) {
		tossed = true
	}
	ok(tossed) // A note without its positive integer expiration is refused at the write.
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2') // and set validates before it drops, so the malformed replacement didn't remove his good note.
	tossed = false
	try {
		brownieAdd(letter, {type: 'Email.', userTag: alice, tag: 't4'})
	} catch (e) {
		tossed = true
	}
	ok(tossed) // add trips the same wires
})

test('', () => {
	ok(isQueryPathKey('provider'))
	ok(isQueryPathKey('browserHash'))
	ok(!isQueryPathKey('some_json')) // underscores are for column titles, never path keys
	ok(!isQueryPathKey('4score')) // must start with a letter
	ok(!isQueryPathKey(''))
})

test('', () => {
	checkQueryRow({
		name_text: 'bob',
		optional_text: '',
		count: 7,
		some_tag: 'yz5OjTi1aeD4YnEM47gUD',
		some_hash: 'VNTDBXDMLKBBT7YICWOHGYE2DKIM7HND55KNAMXXFOWUYAK6CXJQ',
		preference: -1,
		settings_json: {sound: true, volume: 7},
	})
})

test('', () => {
	checkQueryCell('browser_tag', '5WWs2JIIZQZ6UFJj2bHH2')
	checkQueryCell('password_hash', '2KJNI2IKXJPFHUGIUZRAB4AN7WD4OJUY7OWUGGYB3CQ75AD4MBNQ')
	checkQueryCell('name_text', 'bob') // because column title ends "_text" cell value must be a string
	checkQueryCell('name_text', '') // blank is ok
	checkQueryCell('count', 7) // without a type suffix in the title, the cell must hold an integer
	checkQueryCell('geography_json', {country: 'US'}) // because column title ends "_json" cell value must be a plain object
	checkQueryCell('json', {}) // A column can be titled just json, the way a column can be titled just hash; blank is the empty object.
})

test('', () => {
	ok(_type('name_text') == 'text')
	ok(_type('other') == 'other')
	ok(_type('longer_name_hash') == 'hash')
	ok(_type('browser_json') == 'json')
	ok(_type('json') == 'json') // No underscore returns the whole title, which is how bare json and bare hash columns resolve.
})

test('', () => {
	// table names and column titles are like "name" or "some_longer_name"
	ok(isQueryTitle('name'))
	ok(isQueryTitle('some_longer_name'))
	// Titles can't be blank, or have spaces or even uppercase letters, by our convention.
	ok(!isQueryTitle(''))
	ok(!isQueryTitle('has space'))
	ok(!isQueryTitle('Title_Case'))
	// underscores are fine
	ok(isQueryTitle('a'))
	ok(isQueryTitle('a_b'))
	ok(isQueryTitle('a__b'))
	// except not at the start or end
	ok(!isQueryTitle('_'))
	ok(!isQueryTitle('a_'))
	ok(!isQueryTitle('_b'))
	// digits are fine, but not at the start
	ok(isQueryTitle('name2_text'))
	ok(isQueryTitle('a2'))
	ok(!isQueryTitle('2b'))
	ok(!isQueryTitle('2'))
})
