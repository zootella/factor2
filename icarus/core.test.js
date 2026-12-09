import {test, assert} from 'vitest'
import {
	okSizeStartEnd,
	checkTagOrBlank,
	isTagOrBlank,
	randomBetweenLight,
	checkHashOrBlank,
	isHashOrBlank,
	passwordStrength,
	password_iterations_per_cycle,
	passwordCycles,
	encryptSymmetric,
	rsaEncrypt,
	rsaDecrypt,
	curveJwkToKey,
	curveKeyToJwk,
	_toBig,
	fraction,
	int,
	big,
	textLooksLikeInteger,
	safefill,
	defined,
	given,
	squareEncode,
	squareSafe1,
	squareSafe2,
	correctLength,
	say,
	look,
	lookKeys,
	look10Null,
	look20Primitive,
	look30Instance,
	look40Data,
	look50Containers,
	makeText,
	isPlain,
	sortObjectToText,
	sayPlural,
} from './core.js'
import {
	Time,
	hash_size,
	encryptData,
	decryptData,
	curveMakeAgreementKeys,
	curveSign,
	curveVerify,
	curveDerive,
	checkText,
	Data,
	randomBetween,
	passwordHash,
	totpValidate,
} from '@zootella/ergo'
import {Now, toss, log, commas} from './level0.js'
const {ok, throws: bad} = assert // Keep the short names tiny tests used, so test bodies move unchanged.

test('', () => {
	let size = 3
	ok(okSizeStartEnd(size, 0, 1)) // start
	ok(okSizeStartEnd(size, 0, 3)) // whole thing
	ok(okSizeStartEnd(size, 2, 3)) // end

	ok(!okSizeStartEnd(size, 1, 1)) // empty clip
	ok(!okSizeStartEnd(size, 2, 4)) // extends beyond end
	ok(!okSizeStartEnd(size, 3, 4)) // entirely beyond end
})

test('', () => {
	ok(isTagOrBlank('')) // the blank is fine here
	ok(isTagOrBlank('21j3i1DJMw6JPkxYgTt1B')) // and so is a tag
	ok(!isTagOrBlank(' ') && !isTagOrBlank(0) && !isTagOrBlank()) // but nothing in between, and nothing that only compares equal to blank
	ok(checkTagOrBlank('') === '') // passes the value through, even the blank
	ok(checkTagOrBlank('21j3i1DJMw6JPkxYgTt1B') == '21j3i1DJMw6JPkxYgTt1B')
})

test('', () => {
	function roll(low, high) { // test to make sure the apis are there, and sanity check them
		for (let i = 0; i < 100; i++) {
			let r1 = randomBetweenLight(low, high)
			if (r1 < low || r1 > high) return false
		}
		return true
	}
	ok(roll(0, 1)) // coin
	ok(roll(1, 6)) // vegas
	ok(roll(1, 20)) // D20
	ok(roll(13, 19))
	ok(roll(0, 256)) // byte
})

test('', () => {
	let h = 'OJW3O2W4BCQTNLXSZPFMOTMVRSAXI354UD4HIHNQC6U35ZW3QZBA' // a real hash
	ok(isHashOrBlank(h) && isHashOrBlank('')) // a real hash passes, and so does the blank
	ok(!isHashOrBlank(' ') && !isHashOrBlank('not a hash') && !isHashOrBlank(0)) // but nothing in between
	ok(checkHashOrBlank(h) == h) // passes the value through
	ok(checkHashOrBlank('') === '') // even the blank
})

test('', () => {
	ok(passwordStrength('password') == 'Weak')
	ok(passwordStrength('Password1') == 'Fair') // 53 bits, past the 50 that ends weak
	ok(passwordStrength('Tr0ub4dor&3') == 'Strong') // 68 bits
	ok(passwordStrength('correct horse battery staple') == 'Very Strong')

	ok(passwordStrength('aaaaaaaaaaa') == 'Fair') // 51 bits, just over the first line
	ok(passwordStrength('aaaaaaaaaaaaaa') == 'Strong') // 65 bits, exactly on the second line, which belongs to the stronger word
})

test.skip('', async () => { // intentionally slow so not a part of always on unit tests
	let howToMakeASalt = Data({random: 16}).base32() // here's how you make a salt

	let cycles = await passwordCycles()
	log(
		`passwordCycles() reccommends ${cycles} cycles, which is ${
			commas(cycles * password_iterations_per_cycle)
		} iterations`,
	)

	const saltData = Data({base62: 'LjTQvbuRfidxXbw7mE0bjj'})
	async function f(expected, cycles, passwordText) {
		let t = Now()
		ok(
			expected ==
				(await passwordHash({passwordText, iterations: cycles * password_iterations_per_cycle, saltData})).base32(),
		)
		log(`password hashing ${cycles} cycles took ${Now() - t}ms`) // We target 500, but it's faster, ~400 in Node, ~333 in Chrome.
	}
	await f('EXTNMFVLHQJCEFFJHVKDXPUGBSOO4HDQXUHHKMHSB6WKX2PR2CIQ', 39, 'hi')
	await f('ALEXKRISVXSK5LCNJFA6PWE3JHDNDZGFC6X557ZJEV6WS7TY2M3Q', 40, 'hi')
	await f('GIFGRZYZW4PUMPQUH2REIARET34PDCUTGFLIAFKQ7BG3ZJW4OFFQ', 41, 'hi')
	await f('XRTVTGXEBX5TRTPQVCCUJE6SM7WOQ2XH3A5X72TJHKOR5GOVTZQA', 42, 'hi') // Seemingly, Easter eggs abound 🥚
})

test('', () => { // Canonical normalization is important when passwords might be 🇫🇷
	function b16(s) { // base16 without any normalization; Data normalizes to NFC
		let a = (new TextEncoder()).encode(s)
		return (Array.from(a, b => b.toString(16).padStart(2, '0'))).join('')
	}
	let e = 'é' // demonstration of accented Unicode characters and different normalized forms in JavaScript
	let e1 = e.normalize('NFC') // The JavaScript string literal é is already in C form.
	let e2 = e.normalize('NFD') // convert it into D form
	let e3 = e2.normalize('NFC') // round trip back to C form
	ok(e.length == 1 && e1.length == 1 && e2.length == 2 && e3.length == 1)
	ok(b16(e) == 'c3a9')
	ok(b16(e1) == 'c3a9')
	ok(b16(e2) == '65cc81') // form D is different
	ok(b16(e3) == 'c3a9')
})

test('', async () => {
	let symmetric = encryptSymmetric('gemwW4cZwMbk6AAxHrptx3W1UZMV3IRF0pZhPwiQmIN') // example key only the server knows
	let letter, envelope, opened

	letter = 'hello' // the server writes a note
	envelope = await symmetric.encryptText(letter) // seals it in an envelope and gives the envelope to the page
	opened = await symmetric.decryptText(envelope) // gets it back from the page (which couldn't read it) and opens it
	ok(letter == opened)

	letter = { // or the server has more to remember
		explanation:
			"Sealing information on the server to open in the next request. The page will hold the ciphertext, but won't be able to known these contents. And, our ability to reopen the envelope indicates we authored and sealed it, too.",
		expiration: Now() + (2 * Time.second), // but watch out for a replay attack! Always include an expiration time from the trusted server clock; an attacker could replay the envelope, but not know or change the date written inside.
		number: 7,
		validated: true,
		users: ['Alice', 'Bob'],
	}
	envelope = await symmetric.encryptObject(letter)
	opened = await symmetric.decryptObject(envelope)
	ok(opened.number == 7)
	ok(opened.users.length == 2 && opened.users[1] == 'Bob')
})

test('', async () => { // sign and verify with premade keys, as they will come from access secrets
	let privateKeyData = curveJwkToKey(Data({
		base62:
			'Up9YScOXEX9IBJ8sDX8h8bIXEX9KD75pCbP5JrkQINCtKtoQSMapTrW4BMkQU49ZNqLbMcebTtzpP6eQDa5u8XlXPNWr8YerScLaB29gPNaVRu0q8YeR8cDePtvXNHlXQuGw8YdXGKCXB29v8YdXUYaaDN1qJZ5JRKG8MbeQPtwxOa9bGLDrG3PpCrjpHNIoLN9KSJ9uGLP0Sp8h8cZXEX8uGb9pP4wwDbLeCLGoH3L4H6PmRNG2Jc5QIqLoHZoKPMwFSKGgKsLmMYag8cr',
	})) // a jwk of 206 bytes
	let publicKeyData = curveJwkToKey(
		Data({
			base62:
				'Up9YScOXEX9IBJ8sDX8h8bLvT28xT79sPHlXQtLwNtiS7CXEahXTbLpQMPw8arh8bkrUH8x8ZL38XlXU28x8cdwPJLlCrw0Kts4H5efMbTmUb9HPZLJT4ItSYD8CZarCLLpL74pTrLMINCXB29w8YdXDrPXSbGEUJPaQJ5KSKjsG4WbRbsrIZwoMZCsSKeCL6LmJu54QsDLRadwQp9iI',
		}),
	) // a jwk of 158 bytes

	let trueMessage = 'another plaintext message. file 852963, please.'
	let wrongMessage = 'another plaintext message. file 333444, please.'

	let premadeSignatureData = Data({
		base62: '5pinSlkiWpC73iszJtg5QUsFKcAfxP5lQaOnzEP6MeJUWiQ7ihLRNUpKzF6QiS5Zl6OhksO9Zz9jmoMSFRXlIcQI',
	})
	let wrongSignatureData = Data({
		base62: 'ZLOrDBRVT4gf5FS53He0WFNqCKp4tI2rY9fVYf5bG7ZqGQyHFjM97YCHr660soNiVvxPUuU1KkZuhUtwAia3k8',
	})

	let liveSignatureData = await curveSign(privateKeyData, Data({text: trueMessage}))
	ok(await curveVerify(publicKeyData, liveSignatureData, Data({text: trueMessage}))) // valid
	ok(!(await curveVerify(publicKeyData, wrongSignatureData, Data({text: trueMessage})))) // wrong signature
	ok(!(await curveVerify(publicKeyData, liveSignatureData, Data({text: wrongMessage})))) // tampered message

	ok(await curveVerify(publicKeyData, premadeSignatureData, Data({text: trueMessage})))
	ok(!(await curveVerify(publicKeyData, wrongSignatureData, Data({text: trueMessage}))))
	ok(!(await curveVerify(publicKeyData, premadeSignatureData, Data({text: wrongMessage}))))
})

test('', async () => { // premade ecdh keys produce the expected shared secret
	let alicePrivate = curveJwkToKey(Data({
		base62:
			'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9MQJDIGNPCTtTZGtLwQpsZSMaKTaTwHMItG6iGZiPsIrOs0LIY0lHrLgD7SXB29w8YdXIu8wUcWrM50fGriIHsAK70hNsTwT3aYCZadQaGuE4IuKbLDTqamPrLMC3jXB29YScOXEX9IBJ8sDX8h8bIXEX8kDqT8HteuIqGBD5WxNriPZPESZk2H6iNtPwGMD2J3KtC4PAUZ5xK4ecINSXVI',
	})) // a jwk of 224 bytes
	let bobPublic = curveJwkToKey(
		Data({
			base62:
				'Up9gPNaVRu0q8YeRNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX8lT4vkPMZsLZ9KTYWgTbzkObCoHboqRa08IM8kD5TKIsaeR3abP4okLu9c8XlXUH8x8Y0CL6LbKb9gLcarOZW9MY0IDLiPJLpPJWxSNLgObzoTbobJKCrHreYGYPg8XlXOu9t8YdXK2rpDJOXVI',
		}),
	) // a jwk of 150 bytes
	let bobPrivate = curveJwkToKey(Data({
		base62:
			'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX8lT4vkPMZsLZ9KTYWgTbzkObCoHboqRa08IM8kD5TKIsaeR3abP4okLu9c8XlXUH8x8Y0CL6LbKb9gLcarOZW9MY0IDLiPJLpPJWxSNLgObzoTbobJKCrHreYGYPg8XlXOu9t8YdXK2rpDJOXB29Z8YdXTN5eGuDXHNeJOKsDQZDZH7aEMcTXJsDQC5L9D30hRZLrM6GMD4ZqDaeeRp9iI',
	})) // a jwk of 224 bytes
	let alicePublic = curveJwkToKey(
		Data({
			base62:
				'Up9gPNaVRu0q8YeRNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9MQJDIGNPCTtTZGtLwQpsZSMaKTaTwHMItG6iGZiPsIrOs0LIY0lHrLgD7SXB29w8YdXIu8wUcWrM50fGriIHsAK70hNsTwT3aYCZadQaGuE4IuKbLDTqamPrLMC3jXB29YScOXEX9IBJ8sDX9iI',
		}),
	) // a jwk of 150 bytes

	let secretAlice = await curveDerive(alicePrivate, bobPublic)
	let secretBob = await curveDerive(bobPrivate, alicePublic)
	ok(secretAlice.base62() == secretBob.base62())
	ok(secretAlice.base62() == 'Y0N4czvmiVylHBsDiLdSMdoYiTQ394MYYLXgsgryNar8') // known value from these keys

	let evePrivate = curveJwkToKey(Data({
		base62:
			'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9qTJLlLK5pUbsIQtwuE2s5RNGtRuLrSZ58RbiS4zrMKwDL3LnE6ohL6DHRp8h8cZXEX8vT4wQKcTICtStTZkLTK57Qq5XQtDAIuWePbPQGr5GHbSqJ3aMDaLHBKLY8XlXOu9t8YdXK2rpDJOXB29Z8YdXSKadLpsfTsOvLZakHYaBINW6DLDsPKDMRcDXRKw2PtouQ4sgHuLEPK9eE29iI',
	})) // a jwk of 224 bytes
	let secretEve = await curveDerive(evePrivate, bobPublic)
	ok(secretEve.base62() != secretAlice.base62()) // Eve can't derive the same secret.
})

test('', () => { // between our bytes and the web's JWK, both ways
	let publicKey = Data({
		base16:
			'04cfd7b9a773404a60c76636609f36d17c44ad0faaf71f622dd54ad3ab6c04540bec56eb74dcba7a2d53a87e431df9e6b4136a642e6a24b4de9cea8391252767d9',
	})
	let privateKey = Data({
		base16:
			'04cfd7b9a773404a60c76636609f36d17c44ad0faaf71f622dd54ad3ab6c04540bec56eb74dcba7a2d53a87e431df9e6b4136a642e6a24b4de9cea8391252767d94f8aabd9f10e29902ce92959aa2af01c3fa467105dff97d9cdfc28d9d8d9e90c',
	})
	let publicJwk =
		'{"kty":"EC","crv":"P-256","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'
	let privateJwk =
		'{"kty":"EC","crv":"P-256","d":"T4qr2fEOKZAs6SlZqirwHD-kZxBd_5fZzfwo2djZ6Qw","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'

	ok(curveKeyToJwk(publicKey).text() == publicJwk) // A public key's JWK holds x and y, the two halves of the point.
	ok(curveKeyToJwk(privateKey).text() == privateJwk) // A private key's holds the same two, and d, the secret number.
	ok(curveJwkToKey(Data({text: publicJwk})).base16() == publicKey.base16()) // and each reads back to the same bytes
	ok(curveJwkToKey(Data({text: privateJwk})).base16() == privateKey.base16())

	let fromPlatform =
		'{"crv":"P-256","ext":true,"key_ops":["verify"],"kty":"EC","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'
	ok(curveJwkToKey(Data({text: fromPlatform})).base16() == publicKey.base16()) // A JWK the platform exported names its uses and lists its fields in another order, and reads to the same key.
})

test('', async () => { // RSA approach: Alice sends Bob a private message using only Bob's public key.
	// Bob has an RSA keypair--Alice doesn't need one to send him a message.
	let bobRsaPublic = Data({
		base62:
			'Up9gPNaVRu0q8YeR8bLmOu9wS7IXNHlXPNWr8YerScLaB29WR6SXEX9HKr4kJr55K2rpDJOXB29gT7ZXEX9HKr4XB29m8YdXELTgSsecHqarPNLdSbW0ILWqKtwdCb9CP4waQYjlPs0MKZ5PHMiH5DCQMroUZwPPcGLS4GhOrkwIrlrJueLJ6WvPsL5MKsbKb9HQ5WWQq9DIZTNEM97QY50SZTlKsDxKKhpGtwDE456IaWVNs5gQL9BJ6WLJ5iPbLIMZLcSY5GHa5eIbWdKr5gC4IpQ69ZQbstC5TBJ6T4UZkoRKetGrL0JbsFLaT4TJDmQKa0GKsEMY0sLuTbIY9cM55EPrLWQ49PIaWbRbw2S70ZLLalLJCtJsiHN9hCsSrHq08IJD4LLagKrTcIXsXIq5gCbiT6kfSu1rCsKwQrsGLs0nDNPEHZ9mJJWVDKIqPKaeQMsCGb5AQ7exCMZrJYTrNqGhTc0sPrk0Sq5DSLGqLratTsTeU4WnDceDOL9fULaPMMeuQNaBDYaJE4ouJMDuSMlkIMaITZ9CJZGQKH8h8bKXEX90KK528cr',
	}) // ~427 bytes
	let bobRsaPrivate = Data({
		base62:
			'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',
	}) // ~1,669 bytes

	// Alice encrypts a message using Bob's public key--no keypair of her own needed.
	let message = 'Dear Bob, the documents are in the top drawer.'
	let encrypted = await rsaEncrypt(bobRsaPublic, Data({text: message}))

	// Bob decrypts with his private key.
	let decrypted = (await rsaDecrypt(bobRsaPrivate, encrypted)).text()
	ok(decrypted == message)

	// but Bob has no proof Alice sent this--anyone with his public key could have encrypted it.
	// To prove it's from Alice, she would also need a signing keypair (ECDSA) and sign the message separately.
})

test('', async () => { // Curve approach: same message, but both Alice and Bob have keypairs.
	// Both Alice and Bob have ECDH keypairs--note these are much smaller than RSA keys.
	let aliceAgree = await curveMakeAgreementKeys()
	let bobAgree = await curveMakeAgreementKeys()

	let message = 'Dear Bob, the documents are in the top drawer.'

	// Alice derives the shared secret and encrypts.
	let sharedKey = await curveDerive(aliceAgree.privateKey, bobAgree.publicKey)
	let envelope = await encryptData(sharedKey, Data({text: message}))

	// Bob derives the same shared secret and decrypts.
	let sharedKeyBob = await curveDerive(bobAgree.privateKey, aliceAgree.publicKey)
	let decrypted = (await decryptData(sharedKeyBob, envelope)).text()
	ok(decrypted == message)

	// Bob already knows only Alice could have sent this--only their two keypairs produce this shared secret.
	// No separate signing step needed for mutual authentication, though Alice would still add ECDSA for non-repudiation.
})

test('', () => {
	ok(typeof _toBig(5) == 'bigint') // convert
	ok(typeof _toBig(5n) == 'bigint') // pass through unchanged

	let f = fraction([2, 5], [3])
	ok(f.quotient == 3 && f.remainder == 1)

	f = fraction([1, 0], [1]) // multiply by zero is ok
	ok(f.quotient == 0 && f.remainder == 0)
})

test('', () => {
	ok(int(0) === 0) // zero as number, string, and bigint
	ok(int('0') === 0)
	ok(int(0n) === 0)
	ok(int(-1) === -1) // numbers
	ok(int(5) === 5)
	ok(int('789') === 789) // strings
	ok(int('-50') === -50)
	ok(int(3000n) === 3000) // bigint

	ok(big(0) === 0n) // zero as number, string, and bigint
	ok(big('0') === 0n)
	ok(big(0n) === 0n)
	ok(big(-1) === -1n) // numbers
	ok(big(5) === 5n)
	ok(big('789') === 789n) // strings
	ok(big('-50') === -50n)
	ok(big(3000n) === 3000n) // bigint
})

test('', () => {
	ok(textLooksLikeInteger('0'))
	ok(textLooksLikeInteger('5'))
	ok(textLooksLikeInteger('10'))
	ok(textLooksLikeInteger('-1'))
	ok(textLooksLikeInteger('-721'))

	ok(!textLooksLikeInteger(''))
	ok(!textLooksLikeInteger(' '))
	ok(!textLooksLikeInteger('01')) // leading zeroes not allowed
	ok(!textLooksLikeInteger('00'))
	ok(!textLooksLikeInteger('--5'))
	ok(!textLooksLikeInteger('--'))
	ok(!textLooksLikeInteger('5.0')) // non digit characters other than one leading minus not allowed
})

const [switch_off, switch_on] = [false, true]

test('', () => { // Calls to trail are like trailAdd(`Thing ${s} just happened`) assuming s is the correct string; but if it's an object or promise js will just call .toString() on it, trailAdd will add a row with a hash, and then we won't be able to find that hash later! so we must guard against this, as it's quite possible and would be difficult to spot!
	// First, let's just observe how things can go wrong with JavaScript template literals.
	let s = 'hi'
	let b = '' // blank
	let i = 19
	let f = 10 / 3
	let o = {n: 7}
	let a = ['a', 'b']
	let p = Promise.resolve('done') // born resolved, but to get done you have to await p
	let u = undefined
	let n = null
	ok(
		`string: ${s} blank: ${b} and int: ${i} are ok for a trail message; float: ${f}, object: ${o}, array: ${a}, promise: ${p}, undefined: ${u}, and null: ${n} would make a mess` ==
			'string: hi blank:  and int: 19 are ok for a trail message; float: 3.3333333333333335, object: [object Object], array: a,b, promise: [object Promise], undefined: undefined, and null: null would make a mess',
	)

	// sanity check our trail custom tagged template literal function
	ok(safefill`W` == 'W') // only word
	ok(safefill`${'S'}` == 'S') // only space
	let name1 = 'Alice'
	let name2 = 'Bob'
	ok(safefill`Hello ${name1} and ${name2}` == 'Hello Alice and Bob')

	// play around with watching it throw if you pass it blank or a non string
	if (switch_off) log(safefill`here ${name2} put in something ${p} that blows up from above`)
})

test('', () => {
	/*
	let's say you're dealing with a in your code
	but there are some environments where a won't be defined
	to do this safely, use:
	*/
	ok(!defined(typeof n1)) // n1 is never mentioned, not defined
	/*
	there isn't a way to make this just defined(n1)
	because the function call will try to read n1
	and the system will throw you a ReferenceError
	*/
	// oxlint-disable-next-line no-unassigned-vars -- Declared and never set, on purpose, which is the case this line shows.
	let n2
	ok(!defined(typeof n2)) // n2 is letted but not set, not defined

	let n3 = null
	ok(defined(typeof n3)) // n3 is set to null, falsey but yes, defined

	let n4 = undefined
	ok(!defined(typeof n4)) // here's how you return a reference to undefined

	/*
	great, now let's say that you need to look deep somewhere
	the first part and later parts may or may not be defined

	o1 is not mentioned
	o2 is mentioned and empty
	*/
	let o2 = {}
	// o1//throws 'ReferenceError: o1 is not defined'
	ok(o2) // reference ok
	ok(!o2.d1) // going down into something that doesn't exist is ok, and what you get is falsey
	// now let's try to go down twice
	// o2.d1.d2//throws 'TypeError: cannot read properties of undefined'

	/*
	more real example where we're trying to get value v1 from deep somewhere
	*/
	let v1
	// v1 = o1?.d1?.d2//throws because o1 isn't defined
	// v1 = o2.d1.d2//throws, obviously
	v1 = o2?.d1?.d2 // works fine, but only if you are sure o2 is defined
	// oxlint-disable-next-line no-undef -- This test never defines o1, on purpose: guarding it with typeof is the proper use being taught.
	if (defined(typeof o1)) v1 = o1?.d1?.d2 // runs fine, this is the proper use
})

test('', () => {
	function f({p1}) { // Consider this function that follows the pattern of taking named, frequently optional, parameters. This is a helpful pattern, and you're using it more and more. but you have to be careful discerning a parameter omitted, and a parameter passed but with a falsey value!!!
		let found = 0
		if (p1) found++ // You can't do this! If p1 is a given, but blank, string "", it's falsey so we will think we weren't passed anything!
		if (given(p1)) found++ // instead, use the given() helper function, which can find it
		return found // how many times we found the given parameter
	}

	// using given() is necessary for strings
	ok(f({}) == 0) // actually not given
	ok(f({p1: ''}) == 1) // giving value blank: if (p1) can't find it, but if (given(p1)) can, so use that
	ok(f({p1: 'v'}) == 2) // if does work if it's not blank

	// That's really all you need to do: just remember if (given(p)); everything below is just going deeper into how JavaScript works...

	// Note that empty arrays and objects, unlike strings, are truthy, so if() and given() both can find them.
	ok(f({p1: []}) == 2)
	ok(f({p1: {}}) == 2)

	// given() is necessary for not just strings, but other possibly passed parameters with falsey values, like boolean, number, and null.
	ok(f({p1: false}) == 1)
	ok(f({p1: 0}) == 1)
	ok(f({p1: null}) == 1) // 1 here indicates if(given(p1)) could find p1 and if(p1) erroneously could not!

	// so, that's likely all we need here, but to explore further...
	// Note that, after dereferencing, there is no way to distinguish between a passed value undefined and an omitted parameter.
	// oxlint-disable-next-line no-unassigned-vars -- Left unassigned, on purpose, so {p1} below passes a name that's mentioned but undefined.
	let p1 // leave undefined
	let p2 = 'B'
	ok(f({p1, p2}) == 0) // passed, but not defined: neither if() nor given() can find it
	ok(f({p2}) == 0) // no way to tell the line above apart from this one

	// So let's say we ran into a situation where we *really* needed to do that.
	// Inherent to destructuring, there’s no way to distinguish between an omitted property and one that’s been set to undefined.
	// So don't destructure right away; get a reference to the given object c to examine, and then in the next line destructure it:
	function f2(c) { // get the given object as c, first
		const {p1} = c // and destructure in the first line, rather than in the zeroth line
		let found = 0
		if ('p1' in c) found++ // now you can use the in operator on c with "p1", the name of a parameter we're looking for
		if (given(p1)) found++ // second most severe method, good enough for blank strings, at least
		if (p1) found++ // third most, not good enough
		return found
	}
	ok(f2({}) == 0) // actually omitted, finding p1 0 times here is correct

	// in these examples, only the in operator is able to find p1
	ok(f2({p1}) == 1) // mentioned and undefined
	ok(f2({p1: undefined}) == 1) // set to undefined, only the in operator can find it

	// making things a little easier, in and given both work for these present, but falsey, parameters
	ok(f2({p1: 0}) == 2) // falsey values additionally detected by our given() helper function
	ok(f2({p1: false}) == 2)
	ok(f2({p1: null}) == 2)
	ok(f2({p1: ''}) == 2) // the important-to-detect given blank string that led us here!

	// Empty arrays and objects aren't falsey, so now three methods: in, given, and if, all find p1.
	ok(f2({p1: []}) == 3) // empty objects and arrays work with just if()
	ok(f2({p1: {}}) == 3)

	// and, of course, if the value isn't falsey, everybody finds it
	ok(f2({p1: 'A'}) == 3) // and truthy values are detected all ways, of course
	ok(f2({p1: 720}) == 3) // and truthy values are detected all ways, of course
})

test('', () => {
	ok(squareEncode('') == '') // round trip testing is built in
	ok(squareEncode('x') == 'x')
	ok(squareEncode(':') == '[3a]')
	ok(squareEncode('x:') == 'x[3a]')
	ok(squareEncode(':x') == '[3a]x')
	ok(squareEncode('x:x') == 'x[3a]x')
	ok(squareEncode(':x:') == '[3a]x[3a]')
	ok(squareEncode('a:b:c') == 'a[3a]b[3a]c')

	ok(
		squareEncode(
			'Question? Exclimation! Colon: semi; then pi|pe. Comma, we\'ll "quote" name@example.com <tag> (parenthesis) {curl} [square] slash/back\\ `tick` 1+1=2, 2*2=4 til~de hy-phen under_score #hashtag $cashtag 100% carrot^ you&me',
		) ==
			'Question? Exclimation! Colon[3a] semi[3b] then pi[7c]pe. Comma, we[27]ll [22]quote[22] name@example.com [3c]tag[3e] [28]parenthesis[29] [7b]curl[7d] [5b]square[5d] slash[2f]back[5c] [60]tick[60] 1[2b]1[3d]2, 2[2a]2[3d]4 til[7e]de hy-phen under_score #hashtag [24]cashtag 100[25] carrot[5e] you[26]me',
	)
	ok(
		squareEncode(
			'Hello is cześć in Polish, 你好 in Chinese, 안녕하세요 in Korean, こんにちは in Japanese, and مرحبا in Arabic',
		) ==
			'Hello is cze[c59bc487] in Polish, [e4bda0e5a5bd] in Chinese, [ec9588eb8595ed9598ec84b8ec9a94] in Korean, [e38193e38293e381abe381a1e381af] in Japanese, and [d985d8b1d8add8a8d8a7] in Arabic',
	)
	ok(squareEncode('💘🍓 𝓗єŁ𝓁𝕆 ⛵😾') == '[f09f9298f09f8d93] [f09d9397d194c581f09d9381f09d9586] [e29bb5f09f98be]')

	ok(squareEncode(`\ttab and\r\nnext line`) == '[09]tab and[0d0a]next line') // intentionally uses Windows newline
	ok(squareEncode('[[[][][][]]][][[]') == '[5b5b5b5d5b5d5b5d5b5d5d5d5b5d5b5b5d]')
})

test('', () => {
	ok(squareSafe1('a'))
	ok(squareSafe1(' '))
	ok(squareSafe1('@'))

	ok(!squareSafe1('\t')) // tab
	ok(!squareSafe1('牛')) // cow
	ok(!squareSafe1('😄')) // smiley emoji
	ok(!squareSafe1('𝓗')) // Instagram nonsense which also happens to be a surrogate pair

	ok(!squareSafe1('ab')) // giving it two characters
	ok(!squareSafe1('')) // and blank
})

test('', () => {
	squareSafe2('') // valid square encoded text can be blank
	squareSafe2('hello')
	squareSafe2('key[3a] value')
})

test('', () => {
	ok('H'.length == 1)
	ok(correctLength('') == 0)
	ok(correctLength('H') == 1)
	ok(correctLength('He') == 2)

	ok('𝓗'.length == 2) // Length is wrong because this character gets represented as a surrogate pair.
	ok(correctLength('𝓗') == 1) // our function measures it correctly
	ok(correctLength('A 𝓗𝓮𝓵𝓵𝓸 is Hello') == 16)
})

test('', () => {
	ok(say() == '')
	ok(say('a') == 'a')
	ok(say('a', 'b') == 'a b')
	ok(say(7) == '7')
	let o = {}
	ok(say(o.notThere) == 'undefined')
})

test('', () => {
	let supreme = {includeInherited: true, includeNonEnumerable: true, includePrototypeOf: true}
	let pepperoni = {includeInherited: true, includeNonEnumerable: true, includePrototypeOf: false}
	let cheese = {includeInherited: false, includeNonEnumerable: false, includePrototypeOf: false}

	let o = {k1: 5, k2: 7}
	ok(lookKeys(o, cheese) + '' == 'k1,k2')

	let a = ['a', 'b', 'c']
	ok(lookKeys(a, cheese) + '' == '0,1,2')
	ok(lookKeys(a, pepperoni) + '' == '0,1,2,length')
	ok(lookKeys(a, supreme).length > 40) // here's where you get the methods like slice, sort, splice, includes, indexOf, and more
})

test('', () => {
	ok(look10Null(null)) // detects null and only null, not
	ok(!look10Null()) // empty parameter
	ok(!look10Null({})) // empty object
	ok(!look10Null([])) // and array
	ok(!look10Null('')) // blank string
	ok(!look10Null(0)) // zero number
	ok(!look10Null(false)) // false boolean
})

test('', () => {
	ok(look20Primitive().type == 'undefined')
	ok(look20Primitive(undefined).type == 'undefined') // passed explicitly, rather than left out as above
	ok(look20Primitive(false).type == 'boolean')
	ok(look20Primitive(5).type == 'number')
	ok(look20Primitive(5n).type == 'bigint')
	ok(look20Primitive('').type == 'string')
	ok(look20Primitive(checkText).type == 'function')
})

test('', async () => {
	ok(look30Instance(/abc/).type == 'RegExp')
	ok(look30Instance(new Promise((resolve, reject) => resolve('done'))).type == 'Promise')
	let key = crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt', 'decrypt']) // the platform hands back a promise of a key
	ok(look30Instance(key).type == 'Promise') // forgot await
	ok(look30Instance(await key).type == 'CryptoKey') // there it is

	let d = look30Instance(new Date(15 * Time.minute))
	ok(d.type == 'Date' && d.show == '1970-01-01T00:15:00.000Z')
	let map = new Map()
	map.set('k', 120) // add one item
	let r = look30Instance(map)
	ok(r.type == 'Map' && r.n == 1)
	let set = new Set()
	set.add('pink')
	r = look30Instance(set)
	ok(r.type == 'Set' && r.n == 1)

	ok(look30Instance(new WeakMap()).type == 'WeakMap')
	ok(look30Instance(new WeakSet()).type == 'WeakSet')
})

test('', () => {
	let r
	let b = new ArrayBuffer(16)
	r = look40Data(b)
	ok(r.type == 'ArrayBuffer' && r.n == 16)
	r = look40Data(new DataView(b))
	ok(r.type == 'DataView' && r.n == 16)
	r = look40Data(new Int8Array(8))
	ok(r.type == 'Int8Array' && r.n == 8)
	r = look40Data(new Int8Array(8))
	ok(r.type == 'Int8Array' && r.n == 8)
	r = look40Data(new Uint8Array(8))
	ok(r.type == 'Uint8Array' && r.n == 8)
	r = look40Data(new Int16Array(4))
	ok(r.type == 'Int16Array' && r.n == 8)
	r = look40Data(new Uint16Array(4))
	ok(r.type == 'Uint16Array' && r.n == 8)
	r = look40Data(new Int32Array(4))
	ok(r.type == 'Int32Array' && r.n == 16)
	r = look40Data(new Uint32Array(4))
	ok(r.type == 'Uint32Array' && r.n == 16)
	r = look40Data(new Float32Array(4))
	ok(r.type == 'Float32Array' && r.n == 16)
	r = look40Data(new Float64Array(2))
	ok(r.type == 'Float64Array' && r.n == 16)
	r = look40Data(new BigInt64Array(2))
	ok(r.type == 'BigInt64Array' && r.n == 16)
	r = look40Data(new BigUint64Array(2))
	ok(r.type == 'BigUint64Array' && r.n == 16)
})

test('', () => {
	let r
	r = look50Containers([1, 2, 3])
	ok(r.type == 'array' && r.n == 3)
	r = look50Containers({a: 1, b: 2})
	ok(r.type == 'object' && r.n == 2)
})

test('', () => {
	let e = new Error('Title of test error')
	e.watch = {s: 'sample', n: 7}
	e.when = 1050000000000
	let o = {value: 'normal value', huge: 12345678901234567890n, error: e, nested: {}}
	o.nested.self = o // put in two circular references, one in a regular object, the other in the Error object
	e.cause = o.nested
	let s = makeText(o)
	ok(s.includes('"value":"normal value"'))
	ok(s.includes('"huge":"12345678901234567890"'))
	ok(s.includes('"error":{"name":"Error","message":"Title of test error"')) // name and message are here, even on iPhone
	ok(s.includes('"watch":{"s":"sample","n":7},"when":1050000000000'))
	ok(s.includes('"stack":')) // noticed that stack on iPhone, only, front-end, does not begin with name and message
	ok(s.includes('"cause":{"self":"CircularReference."}') && s.includes('"nested":"CircularReference."}'))
})

test('', () => {
	ok(JSON.stringify() === undefined && makeText() === undefined) // notice it's not the string "undefined"

	ok(makeText(5) == '5')
	ok(makeText('hi') == '"hi"') // adds double quotes
	ok(makeText(['hi', 5]) == '["hi",5]')
	ok(makeText({key1: 'value1', key2: 7}) == '{"key1":"value1","key2":7}') // we'll almost always give stringify an object
})

test.skip('', () => { // skipped because errors are slow; this is just a demonstration
	// oxlint-disable no-unused-expressions, no-undef, unicorn/no-new-array -- This demonstration makes JavaScript throw its own TypeError, ReferenceError and RangeError on purpose.
	// I didn't go to the bike shed, JSON.stringify *drove* me to the bike shed! Code to demonstrate those limitations:
	const x = JSON.stringify // compare to brand X

	// demonstration 1: not showing errors
	let o = {
		s: 'hi',
		n: 7,
		e: new Error('message'),
	}
	ok(x(o) == '{"s":"hi","n":7,"e":{}}') // useless empty object which Datadog will even omit!
	log(makeText(o)) // see the error details

	// demonstration 2: throwing on BigInt
	try {
		let o2 = {
			big2: BigInt(5),
		}
		log(makeText(o2)) // just says it threw, importantly without actually throwing
		x(o2) // throws
		ok(false) // won't get here
	} catch (e) {
		log(look(e)) // the message is "Do not know how to serialize a BigInt"
	}

	// demonstration 3: throwing on a circular reference
	try {
		let o3 = {}
		o3.circular3 = o3
		log(makeText(o3)) // here also, just says stringify threw, importantly without actually throwing
		x(o3)
		ok(false)
	} catch (e) {
		log(look(e)) // cool message like "Converting circular structure to JSON ... property 'circular3' closes the circle"
	}

	// and now for why we're here, seeing errors
	function includesAll(s, a) {
		a.forEach(tag => ok(s.includes(tag)))
	}
	try {
		let o = {}
		o.notHere.andBeyond
	} catch (e) {
		let d = {} // also wrap the caught error into a larger object d, and stringify that
		d.note1 = 'note one'
		d.note2 = 17
		d.caughtError = e // pin the caught error within our big picture object

		let s = makeText(d)
		includesAll(s, ['note one', '17', 'TypeError', 'andBeyond'])
		log(look(s))
	}

	// make sure it works with toss()
	try {
		let a = 'apple'
		let b = 200
		let c = ['carrot', 'car', 'carpentry']
		toss('custom1', {a, b, c})
	} catch (e) {
		let s = makeText(e)
		includesAll(s, ['apple', '200', 'TossError', 'carpentry', 'tossWatch', 'tossTick', 'tossWhen'])
		log(look(s))
	}

	// third demonstration, an error pinned to an error the way JavaScript does it
	let examine
	try {
		let d3 = neverDefined3 // will throw ReferenceError
	} catch (e3) {
		try {
			let a = new Array(-1)
		} catch (e4) {
			ok(!e4.cause) // We don't do this, but JavaScript could attach one error to another using the property named "cause".
			e4.cause = e3 // confirmed we're not overwriting anything, pin it ourselves
			examine = e4
		}
	}
	const mustHave = ['RangeError', 'Invalid array length', 'ReferenceError', 'neverDefined3 is not defined']
	let s1 = look(examine) // first, look with your look(), pride of the bike shed, verbose, complete, custom, but not reversible
	log(s1)
	includesAll(s1, mustHave)
	let s2 = makeText(examine) // next, with your wrapped stringify()
	log(s2)
	includesAll(s2, mustHave)
	// oxlint-enable no-unused-expressions, no-undef, unicorn/no-new-array
})

test('', () => {
	ok(sortObjectToText({b: 2, a: 1}) == sortObjectToText({a: 1, b: 2})) // the same data built in either order prints the same
	ok(sortObjectToText({b: 2, a: 1}) == '{"a":1,"b":2}')
	ok(sortObjectToText({o: {z: 1, y: 2}}) == '{"o":{"y":2,"z":1}}') // sorted at every level, not just the top
	ok(sortObjectToText({list: [{b: 1, a: 2}, 'x']}) == '{"list":[{"a":2,"b":1},"x"]}') // objects inside arrays sort too, while the array's own order is data
	ok(sortObjectToText({a: 1}) == makeText({a: 1})) // with one key, or keys already in order, it's the plain text
})

test('', () => { // what a plain object holds: strings, finite numbers, booleans, null, arrays, and more plain objects
	ok(isPlain({})) // the blank
	ok(isPlain({provider: 'Discord.', identifier: 'abc123'})) // the common shape: a flat bag of named strings
	ok(isPlain({country: 'US', city: 'Akron', ok: true, ratio: 1.5, n: -7, missing: null})) // every plain kind of value
	ok(isPlain({nested: {list: [1, 'two', {three: 3}]}})) // nesting and arrays ride inside
	ok(isPlain({absent: undefined})) // an undefined property is dropped by print, the same meaning as leaving the key out
	ok(isPlain({n: 9007199254740992})) // a whole number past 2^53, like an identifier a third party sent as a number, which JavaScript rounded when it read it; it stores exactly as held, and isInt refuses it at the moment code reads a number to use it as an integer
})

test('', () => { // what it refuses: everything a trip through stringification would quietly change
	ok(!isPlain()) // nothing isn't an object
	ok(!isPlain(null)) // neither is null; the blank is {}
	ok(!isPlain([1, 2, 3])) // an array can't be the whole thing; it can ride inside one
	ok(!isPlain('{"a":1}')) // pre-stringified text isn't an object; pass the object
	ok(!isPlain({n: NaN})) // would print as null
	ok(!isPlain({n: Infinity})) // so would this
	ok(!isPlain({n: 9n})) // bigint would print as a string, a silent type change
	ok(!isPlain({when: new Date()})) // a Date would print as a string; store a tick or a text form deliberately instead
	ok(!isPlain({list: [1, undefined, 3]})) // an undefined element would print as null
	let circular = {}
	circular.self = circular
	ok(!isPlain(circular)) // would print as a marker, not data
})

test('', () => {
	ok(sayPlural(0) == 's') // like "0 carrots"
	ok(sayPlural(1) == '') // like "1 carrot"
	ok(sayPlural(2) == 's') // like "2 carrots"
})

/*
RFC4648: base32 character encoding

to store sha256 hash values in the database in a column typed CHAR(52)
you want something (a) brief, (b) double-clickable, and (c) length determined by byte size not value
AI4APBJZISGTL4DOOJRKYPSACN4YSR55NVOJDZCKGXFKEX4AEJHQ, for example

base16 has (b) and (c) but not (a)
base64 has (a) and (c) but not (b)
base62 has (a) and (b) but not (c), and is also our invention rather than an established standard
base32 has (b) and (c) like base16 while being much shorter

Data() has short zero dependency implementations of base16, 32, 62, and 64
turn on this fuzz tester to use the base32 implementation that comes with otpauth to confirm our base32 implementation matches
*/
async function cycle4648(size) {
	const {otpauth} = await (await import('./level1.js')).fuzzDynamicImport()
	let d0 = Data({random: size})
	let s1 = d0.base32() // we've written our own implementation of base32 encoding into Data
	let s2 = otpauth.Secret.fromHex(d0.base16()).base32 // confirm it matches the behavior in the popular otpauth module
	ok(s1 == s2)
	let d1 = Data({base32: s1})
	let d2 = Data({array: otpauth.Secret.fromBase32(s2).bytes})
	ok(d1.base16() == d2.base16())
}

test.skip('', async () => {
	async function f1() {
		let size = hash_size
		await cycle4648(size)
	} // a SHA-256 hash value is 32 bytes (256 bits) 52 base32 characters
	async function f2() {
		let size = 20
		await cycle4648(size)
	} // a standard TOTP secret is 20 bytes (160 bits) 32 base32 characters
	async function f3() {
		let size = randomBetween(1, 8)
		await cycle4648(size)
	} // short
	async function f4() {
		let size = randomBetween(1, 1024)
		await cycle4648(size)
	} // longer

	let cycles1 = await testCycle(1 * Time.second, f1)
	let cycles2 = await testCycle(1 * Time.second, f2)
	let cycles3 = await testCycle(1 * Time.second, f3)
	let cycles4 = await testCycle(1 * Time.second, f4)
	log(look({cycles1, cycles2, cycles3, cycles4}))
})

async function testCycle(m, f) {
	let n = Now()
	let cycles = 0
	while (Now() < n + m) {
		cycles++
		await f()
	}
	return cycles
}

/*
RFC6238: time-based one-time password
*/
async function cycle6238() {
	const {otpauth} = await (await import('./level1.js')).fuzzDynamicImport()
	let d = Data({random: 20}) // random shared secret for a TOTP enrollment
	let t = randomBetween(0, 100 * Time.year) // random timestamp between 1970 and 2070

	let code =
		(new otpauth.TOTP({secret: otpauth.Secret.fromBase32(d.base32()), algorithm: 'SHA1', digits: 6, period: 30}))
			.generate({timestamp: t}) // npm otpauth module generates the code
	ok(await totpValidate({secret: d, code, now: t})) // our implementation validates it
}

test.skip('', async () => {
	const seconds = 4
	let cycles = await testCycle(seconds * Time.second, cycle6238)
	log(
		`In ${seconds} seconds, matched 📲 ${
			commas(cycles)
		} RFC 6238 TOTP codes with random secrets and times confirming npm's otpauth == our single screen browser crypto implementation, FTW`,
	)
})
