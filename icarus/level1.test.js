import {test, assert} from 'vitest'
import {
	middleDot,
	thinSpace,
	Limit,
	cropToLimit,
	trimLines,
	trimLine,
	deaccent,
	slug,
	_checkName,
	validateName,
	isAction,
	isActionOrBlank,
	isActions,
	check,
	_isEach,
	validateEmail,
	validatePhone,
	validateCard,
	validateDate,
	_ageDate,
	validateWallet,
	browserIsBesideAppStore,
	getBrowserGraphics,
	indexRecords,
	addRecords,
} from './level1.js'
import {Time, Tag, sha256, Data, randomBetween} from '@zootella/ergo'
import {Now, log} from './level0.js'
const {ok, throws: bad} = assert // Keep the short names tiny tests used, so test bodies move unchanged.

test('', () => {
	ok(middleDot === '\u00B7') // U+00B7 on websites about Unicode
	ok(thinSpace === '\u2009') // U+2009
	ok(middleDot.length == 1 && Data({text: middleDot}).base16() == 'c2b7') // one character, but two bytes
	ok(thinSpace.length == 1 && Data({text: thinSpace}).base16() == 'e28089') // one character, but three bytes
})

test('', async () => {
	function f(s, characters, bytes) {
		ok(s.length == characters)
		ok(Data({text: s}).size() == bytes)
	}
	// We'll enforce the above limits with the easy and common s.length, while realizing perceived characters and actual bytes are not always the same!
	f('A', 1, 1) // simple letter A, one character, one byte
	f('é', 1, 2) // acute e, one character, two bytes
	f('😀', 2, 4) // emoji and Instagram fonts can be more!
	f('𝕏', 2, 4)

	ok(Tag().length == Limit.tag) // program types
	ok((await sha256(Data({random: 4}))).base32().length == Limit.hash)
})

test('', () => {
	let limit
	ok(cropToLimit('123456', limit, 5) == '12345') // limit not set, so goes to the required given default
	limit = 3
	ok(cropToLimit('123456', limit, 5) == '123')
})

test('', () => {
	ok(trimLines(`A\r\nB`).lines.length == 2) // Windows-style
	ok(trimLines('\nA\n\nB\n').lines.length == 2)

	// add some tests to confirm no blank lines, and .text ends \n
	// ttd february2025
})

test('', () => {
	ok(trimLine('a') == 'a')
	ok(trimLine('') == '')
	ok(trimLine(' ') == '')

	ok(trimLine('\nA\nB\n') == 'A B')
	ok(trimLine(`\tIndented  wide\n`) == 'Indented wide')

	ok(trimLine(`$12${thinSpace + thinSpace}345${middleDot}67`) == `$12${thinSpace}345${middleDot}67`)
	ok(trimLine('  First\u00A0 Last  ') == 'First\u00A0Last') // Unicode nonbreaking space
})

test('', () => {
	ok(deaccent('áéíóúÁÉÍÓÚ') == 'aeiouAEIOU')
	ok(deaccent('français') == 'francais')
	ok(deaccent('İstanbul (Not Constantinople)') == 'Istanbul (Not Constantinople)') // tmbg

	ok(deaccent('łódź') == 'łodz') // This method is pretty good and very simple, but really only works for vowels; chat says NFKD might get this one; there's also npm slugify.
})

// export function liveBox(s) { return slug(s) }//live box is great for playing with slug, also
test('', () => {
	ok(slug('Strong🐯✊Cat') == 'Strong-Cat')
	ok(slug('東京TOK❤️JFK女の子') == 'TOK-JFK')
	ok(slug('___Hello, World___') == '__Hello-World__')
	ok(slug('_._._.another..day_._._.') == '_.another.day_')
	ok(slug('_._._.another..day._._._') == '_.another.day._')
	ok(slug('007agent007') == 'agent007')
	ok(slug(`The Price is $12${thinSpace + thinSpace}345${middleDot}67, please.`) == 'The-Price-is-12-345-67-please')
	ok(slug(`\tt1\tt2\nNet\nWin\r\nOS9\rUni\u2028And null\0`) == 't1-t2-Net-Win-OS9-Uni-And-null') // a little System 9 in there, for you
})

test('', () => {
	// example use
	ok(_checkName({f2: 'My Name', f1: 'My-Name', f0: 'my-name'}) == 'Ok.') // all valid and happen to match
	ok(_checkName({f2: '2B', f1: 'TwoB', f0: 'twob'}) == 'Ok.') // all valid, with formal is custom from page

	ok(_checkName({f2: ''}) != 'Ok.') // make sure blank is identified as not valid
	ok(_checkName({f1: ''}) != 'Ok.')
	ok(_checkName({f0: ''}) != 'Ok.')

	ok(_checkName({f2: ' '}) == 'page form not valid') // cannot be made valid, not ok
	ok(_checkName({f2: ' Untrimmed'}) == 'page form round trip mismatch') // have to be made valid, also not ok
	ok(_checkName({f1: 'Has Space'}) == 'formal form round trip mismatch')
	ok(_checkName({f0: 'Uppercase'}) == 'normal form round trip mismatch')

	// below, all four forms are valid individually...
	ok(_checkName({f1: 'Name-1', f0: 'name-1'}) == 'Ok.') // ...and together
	ok(_checkName({f1: 'Name-1', f0: 'name-2'}) != 'Ok.') // ...but not together!
})

test('', () => {
	function f(raw, normal, formal, page) {
		let v = validateName(raw)
		ok(v.f0 == normal)
		ok(v.f1 == formal)
		ok(v.f2 == page)
	}
	let v = validateName('2 Rainbows 🌈🌈 4U ') // raw text from user that starts with number, contains emoji, and has an extra space at the end
	ok(v.f2 == '2 Rainbows 🌈🌈 4U') // text to display on the page, trimmed
	ok(v.f1 == 'Rainbows-4U') // chosen route, case preserved
	ok(v.f0 == 'rainbows-4u') // normalized route to confirm unique and then reserve--both of these routes work

	ok(!validateName('Terms').ok) // format is valid, but normal form is reserved
})

test('', () => {
	ok(!isAction(''))
	ok(!isAction('Go')) // period required
	ok(isAction('Go.'))
	ok(isAction('Go2.')) // number is fine

	ok(isActionOrBlank('')) // Blank passes, because blank is what a cell holds when there's no tag to name.
	ok(isActionOrBlank('Go.'))
	ok(!isActionOrBlank('Go')) // anything else is still held to the tag shape
	ok(!isActionOrBlank(0)) // and neither 0 nor false is the blank

	ok(isActions({action: 'Action2.', actions: ['Action1.', 'Action2.']}))
	ok(!isActions({action: 'Action3.', actions: ['Action1.', 'Action2.']})) // named but missing
})

test('', () => {
	let tag = 'AgKxru95C7jFp5iPuK9O7', hash = 'OJW3O2W4BCQTNLXSZPFMOTMVRSAXI354UD4HIHNQC6U35ZW3QZBA'
	ok(_isEach({Text: ['a']})) // one value still rides in an array
	ok(_isEach({Text: ['a', 'b', 'c']})) // several of one type is where this reads best
	ok(_isEach({String: [''], Text: ['a'], Int: [-1], Int0: [0, 5], Int1: [1]})) // the fundamentals
	ok(_isEach({Tag: [tag], Hash: [hash], Action: ['Go.'], Plain: [{a: 1}]})) // and the types built on them
	ok(_isEach({TagOrBlank: [tag, ''], HashOrBlank: [hash, ''], ActionOrBlank: ['Go.', '']})) // each with its form that lets the blank through

	ok(!_isEach({Text: ['a', ' b', 'c']})) // one wrong value among good ones
	ok(!_isEach({Text: ['a'], Int1: [0]})) // a wrong value under a later key
	ok(!_isEach({Int0: ['5']})) // the right idea in the wrong type
	ok(!_isEach({Tag: [tag, '']})) // a blank where only a tag will do
	ok(!_isEach({Plain: [{a: NaN}]})) // an object holding a number that has no JSON form

	check({Tag: [tag], Text: ['a'], Int0: [0]}) // and check() itself returns quietly when everything is right
})

test('', () => {
	// sanity check
	ok(!validateEmail('').ok)
	ok(validateEmail('name@example.com').ok)
	ok(validateEmail(` First.Last@EXAMPLE.COM\n`).ok)

	// mistakes
	ok(!validateEmail('name#example.com').ok) // spaces
	ok(!validateEmail('first last@example.com').ok) // spaces
	ok(!validateEmail('first.last@example com').ok)
	ok(!validateEmail('first@last@example.com').ok) // two ats

	// dots
	ok(validateEmail('first.last@department.example.com').ok) // correct
	ok(!validateEmail('first.last@example..com').ok)
	ok(!validateEmail('first.last@.example.com').ok)
	ok(!validateEmail('first.last@example.com.').ok)
	ok(!validateEmail('first.last@example').ok)

	// no edge dots in name, either; this one you weren't even sure about
	ok(!validateEmail('.name@example.com').ok)
	ok(!validateEmail('name.@example.com').ok)

	// four forms when valid
	function f(raw, f1, f2, f0) {
		let v = validateEmail(raw)
		ok(v.ok)
		ok(v.f1 == f1)
		ok(v.f2 == f2)
		ok(v.f0 == f0)
	}
	// lowercasing to keep working, make pretty, and detect a duplicate
	f(' Name@Example.com ', 'Name@Example.com', 'Name@example.com', 'name@example.com')
	f(' NAME@EXAMPLE.COM ', 'NAME@EXAMPLE.COM', 'NAME@example.com', 'name@example.com')
	// preventing Gmail users from making multiple accounts
	f(' first.last@hotmail.com ', 'first.last@hotmail.com', 'first.last@hotmail.com', 'first.last@hotmail.com')
	f(' first.last@gmail.com ', 'first.last@gmail.com', 'first.last@gmail.com', 'firstlast@gmail.com')
	f('a.b.c@proton.me', 'a.b.c@proton.me', 'a.b.c@proton.me', 'abc@proton.me')
	// Google's two mailbox domains unify in f0 (googlemail.com → gmail.com) so a user can't register both as separate accounts; formal and display forms keep what the user typed.
	f(' first.last@googlemail.com ', 'first.last@googlemail.com', 'first.last@googlemail.com', 'firstlast@gmail.com')
	f(' Wolfgang.12@GoogleMail.com ', 'Wolfgang.12@GoogleMail.com', 'Wolfgang.12@googlemail.com', 'wolfgang12@gmail.com')
	// outsmarting the +spam trick
	f('bob+spam@yahoo.com', 'bob+spam@yahoo.com', 'bob+spam@yahoo.com', 'bob@yahoo.com')
	f('bob+spam+note@yahoo.com', 'bob+spam+note@yahoo.com', 'bob+spam+note@yahoo.com', 'bob@yahoo.com')
	f('a.b+spam@proton.me', 'a.b+spam@proton.me', 'a.b+spam@proton.me', 'ab@proton.me')

	// domain and isGmail properties on the success return
	let g1 = validateEmail('alice@gmail.com')
	ok(g1.domain == 'gmail.com' && g1.isGmail)
	let g2 = validateEmail('alice@googlemail.com')
	ok(g2.domain == 'googlemail.com' && g2.isGmail) // Domain field shows what the user typed (lowercased); isGmail aliases both.
	let g3 = validateEmail('alice@example.com')
	ok(g3.domain == 'example.com' && !g3.isGmail)
})

test('', () => {
	ok(!validatePhone('').ok) // blank
	ok(!validatePhone('5551234').ok) // local
	ok(!validatePhone('pizza').ok) // nonsense

	function f(country, f0, raw, f2) {
		let v = validatePhone(raw)
		ok(v.ok)
		ok(v.phone.country == country)
		ok(v.f2 == f2)
		ok(v.f0 == f0)
	}

	// common typing
	f('US', '+14155552671', '4155552671', '+1 415 555 2671')
	f('US', '+14155552671', '14155552671', '+1 415 555 2671')
	f('US', '+14155552671', '+14155552671', '+1 415 555 2671')

	// extra characters, still valid
	f('US', '+14155552671', '415 555 2671', '+1 415 555 2671')
	f('US', '+14155552671', '415.555.2671', '+1 415 555 2671')
	f('US', '+14155552671', '415-555-2671', '+1 415 555 2671')
	f('US', '+14155552671', ` \t415 5552671\n`, '+1 415 555 2671')

	// around the world
	f('US', '+14155552671', '+14155552671', '+1 415 555 2671') // United States
	f('GB', '+442071838750', '+442071838750', '+44 20 7183 8750') // United Kingdom
	f('CA', '+14165555555', '+14165555555', '+1 416 555 5555') // Canada
	f('AU', '+61293744000', '+61293744000', '+61 2 9374 4000') // Australia
	f('DE', '+493012345678', '+493012345678', '+49 30 12345678') // Germany
	f('FR', '+33123456789', '+33123456789', '+33 1 23 45 67 89') // France
	f('JP', '+81312345678', '+81312345678', '+81 3 1234 5678') // Japan
	f('IN', '+911234567890', '+911234567890', '+91 1234 567 890') // India
	f('CN', '+8613812345678', '+8613812345678', '+86 138 1234 5678') // China
	f('BR', '+5511987654321', '+5511987654321', '+55 11 98765 4321') // Brazil
})

test('', () => {
	// some valid international credit card numbers from chat
	ok(validateCard('4111 1111 1111 1111').ok) // Visa
	ok(validateCard('5555 5555 5555 4444').ok) // MasterCard
	ok(validateCard('3782 822463 10005').ok) // American Express (Amex)
	ok(validateCard('6011 1111 1111 1117').ok) // Discover
	ok(validateCard('3566 1111 1111 1113').ok) // JCB (Popular in Japan)
	ok(validateCard('3056 9309 0259 04').ok) // Diners Club International
	ok(validateCard('6759 6498 2643 8453').ok) // Maestro (Popular in Europe)
	ok(validateCard('4000 0566 5566 5556').ok) // Carte Bancaire (Popular in France)
	ok(validateCard('6304 0000 0000 0000').ok) // Laser (Previously popular in Ireland)
	ok(validateCard('6200 0000 0000 0005').ok) // China UnionPay (Popular in China)
	ok(validateCard('6071 7980 0000 0000').ok) // NPS Pridnestrovie (Popular in Transnistria)

	// more that should be valid, but Braintree doesn't like them
	ok(!validateCard('5067 9900 0000 0000 0009').ok) // Elo (Popular in Brazil)
	ok(!validateCard('6062 8288 0000 0000').ok) // Hipercard (Popular in Brazil)
	ok(!validateCard('6071 9811 0000 0000').ok) // RuPay (Popular in India)
	ok(!validateCard('6370 0028 0000 0000').ok) // Interac (Popular in Canada)
	ok(!validateCard('5019 5555 5555 5555').ok) // Dankort (Popular in Denmark)
	ok(!validateCard('5610 0000 0000 0000').ok) // Bankcard (Popular in Australia)
	ok(!validateCard('2200 0000 0000 0000').ok) // Mir (Popular in Russia)
	ok(!validateCard('4779 9990 0000 0000').ok) // Zimswitch (Popular in Zimbabwe)

	// get the type soon as the user is typing, even when it's not valid yet
	function a(partial, type) {
		let v = validateCard(partial)
		ok(!v.ok) // not valid yet
		ok(v.cardType[0].niceType == type) // name of first possible type identified
	}
	a('4111', 'Visa')
	a('55', 'Mastercard') // Braintree says not internally capitalized
	a('3782 822', 'American Express')

	// four forms when valid
	function b(raw, f2, f0) {
		let v = validateCard(raw)
		ok(v.ok)
		ok(v.f2 == f2)
		ok(v.f0 == f0)
	}
	b('4111 1111 1111 1111', '4111 1111 1111 1111', '4111111111111111')
	b('4111111111111111', '4111 1111 1111 1111', '4111111111111111')
	b('4111-1111-1111-1111', '4111 1111 1111 1111', '4111111111111111')
	b(`4111 1111 1111 1111\n`, '4111 1111 1111 1111', '4111111111111111')
	b('3782 822463 10005', '3782 822463 10005', '378282246310005')
	b('3782 8224 6310 005', '3782 822463 10005', '378282246310005')
})

test('', () => {
	let v = validateDate('20030525')
	ok(v.ok && v.year == 2003 && v.month == 5 && v.day == 25)
})

test('', () => {
	ok(_ageDate('20000101', 0, Date.parse('2020-01-01T00:00:00.000Z')) == 20) // sanity checking with a Y2K baby

	// Around the world in the winter, here is what pages running (new Date()).getTimezoneOffset() can tell us:
	const offset = { // presented left to right on the map, which is small to big UTC hour offsets, and big to small getTimezoneOffset()s
		bakerIsland: 720, // Baker Island (UTC-12) and the furthest westward possible 🗺️
		california: 480, // California (UTC-8 in winter)
		rockies: 420, // Mountain time (UTC-7 in winter)
		caboVerde: 60, // Cabo Verde (UTC-1)
		london: 0, // London (UTC+0 in winter)
		alps: -60, // Zurich (UTC+1 in winter)
		tokyo: -540, // Tokyo (UTC+9)
		lineIslands: -840, // Line Islands (UTC+14) and the furthest eastward possible
	} // but what about summertime? Daylight savings shifts don't go outside this range.

	// example
	let n = 1710462000000 // For the purposes of this test, we're 20 minutes into the Ides of March, 2024, Zulu 🗡️
	ok((new Date(n)).toISOString() == '2024-03-15T00:20:00.000Z')
	let r = '20040315' // and the user has entered that day as his birthday, twenty years earlier.
	ok(_ageDate(r, offset.rockies, n) == 19) // It's not his 20th birthday yet back home in the Canadian Rockies ⛰️
	ok(_ageDate(r, offset.alps, n) == 20) // but it is where he's shredding the Alps 🇨🇭

	// It's the very start of June in 🇬🇧, let's shift an ID date back and forth.
	ok(_ageDate('19791231', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 22)
	ok(_ageDate('19800101', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 22)
	ok(_ageDate('19800531', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // born yesterday, May 31st
	ok(_ageDate('19800601', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // born today
	ok(_ageDate('19800602', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 21) // born tomorrow
	ok(_ageDate('19801231', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 21)
	ok(_ageDate('19810101', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 21)

	// next, shift the location west to east
	ok(_ageDate('19800601', offset.bakerIsland, Date.parse('2002-06-01T00:00:00.000Z')) == 21) // westward edge
	ok(_ageDate('19800601', offset.caboVerde, Date.parse('2002-06-01T00:00:00.000Z')) == 21) // still young in Cabo
	ok(_ageDate('19800601', offset.london, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // aged up in London
	ok(_ageDate('19800601', offset.alps, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // and in Zurich
	ok(_ageDate('19800601', offset.lineIslands, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // eastward edge

	// third and last, hang out at the Shepherd Gate Clock for a year
	ok(_ageDate('19800601', 0, Date.parse('2002-01-01T00:00:00.000Z')) == 21) // start of the year
	ok(_ageDate('19800601', 0, Date.parse('2002-05-31T23:59:59.999Z')) == 21) // not quite your birthday yet
	ok(_ageDate('19800601', 0, Date.parse('2002-06-01T00:00:00.000Z')) == 22) // now the party's started 🎉
	ok(_ageDate('19800601', 0, Date.parse('2002-06-01T00:00:00.001Z')) == 22) // going hard
	ok(_ageDate('19800601', 0, Date.parse('2002-12-31T23:59:59.999Z')) == 22) // end of the year
})

test('', () => {
	ok(validateWallet('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045').ok) // vitalik.eth, Milady
	ok(validateWallet('0xd8da6bf26964af9d7eed9e03e53415d37aa96045').ok) // lowercased ok, this is common
	ok(validateWallet('0XD8DA6BF26964AF9D7EED9E03E53415D37AA96045').ok) // uppercased even including "0X" ok
	ok(validateWallet('d8da6bf26964af9d7eed9e03e53415d37aa96045').ok) // no prefix also ok

	ok(validateWallet(`0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\n`).ok) // edge space is fine
	ok(validateWallet('  0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045  ').ok)
	ok(!validateWallet('0x d8dA6BF26964aF9D7eEd9e03E53415D37aA96045').ok) // interior space is not

	ok(!validateWallet('').ok) // blank
	ok(!validateWallet('bad').ok) // random wrong other string

	ok(validateWallet('0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef').ok) // good
	ok(!validateWallet('xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef').ok) // not enough prefix
	ok(!validateWallet('00xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef').ok) // too much prefix

	ok(!validateWallet('0xdeadbeefHeadbeefdeadbeefdeadbeefdeadbeef').ok) // bad base16 digit
	ok(!validateWallet('0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbe').ok) // too short
	ok(!validateWallet('0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefef').ok) // too long

	let v1 = validateWallet('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045') // checksum correct
	let v2 = validateWallet('0xd8da6BF26964aF9D7eEd9e03E53415D37aA96045') // checksum mistake!
	let v3 = validateWallet('0xd8da6bf26964af9d7eed9e03e53415d37aa96045') // lowercased input
	let v4 = validateWallet('0xD8DA6BF26964AF9D7EED9E03E53415D37AA96045') // uppercased input

	ok(v1.ok && v2.ok && v3.ok && v4.ok) // all are valid
	ok(v2.checksumWarning) // important checksum warning
	ok(!v1.checksumWarning && !v3.checksumWarning && !v4.checksumWarning) // others don't need that warning
})

test('', () => {
	browserIsBesideAppStore()
	getBrowserGraphics()
	// The answers only make sense when called in a browser tab, but make sure they're safe to call everywhere, like lambda, Nuxt server render in Cloudflare web worker, and so on.
})

test.skip('', () => { // and a rudimentary fuzz buster:
	function run1(capacity, timeRange) {
		let a = []
		let index = indexRecords(a)
		let now = Now()
		for (let t = 1; t <= capacity; t++) {
			addRecords(a, [{tag: Tag(), tick: randomBetween(now - timeRange, now)}], index)
			// This is slow because we're intentionally not giving add sorted records.

			// make sure the array has the right number of items
			ok(a.length == t && Object.keys(index.o).length == t)
			// and that they're sorted by tick, at least
			for (let i = 0; i < a.length - 2; i++) ok(a[i].tick >= a[i + 1].tick)
		}
	}
	function run2(seconds, timeRange, capacity) {
		let now = Now()
		let cycles = 0
		while (Now() < now + (seconds * Time.second)) {
			run1(capacity, timeRange)
			cycles++
		}
		log(`did ${cycles} cycles with capacity ${capacity} in ${seconds} seconds`)
	}
	const seconds = 4
	const timeRange = Time.minute // like Time.year, or 10 to pile up tick collisions, which are ok
	run2(seconds, timeRange, 4) // lots of cycles building to a very short array to test all the corners
	run2(seconds, timeRange, 16)
	run2(seconds, timeRange, 256)
})
