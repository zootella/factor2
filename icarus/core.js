
import {//from ergo
Time, tag_length, Tag, isTag, hash_size,
hash_length, isHash, sha256, passwordBits, symmetricMakeKey, encryptData,
decryptData, curveMakeSigningKeys, curveMakeAgreementKeys, curveSign, curveVerify,
curveDerive,
checkInt0, checkNumerals, checkText, isText,
Bin, Data, randomBetween, hashText, passwordHash,
totpValidate, deindent, saySize4, hashStream,
} from '@zootella/ergo'
import {//from level0
noop, test, ok,
Now, sayStamp,
toss, log, commas,
_customErrorKeys,
} from './level0.js'

//simple ergonimic cipherpunk primitives widely useful




//  _   _                
// | |_(_)_ __ ___   ___ 
// | __| | '_ ` _ \ / _ \
// | |_| | | | | | |  __/
//  \__|_|_| |_| |_|\___|
//                       

export function inSeconds(t) { return t / Time.second }//cookies and some other configurations use units of seconds, not milliseconds




//  _            _   
// | |_ _____  _| |_ 
// | __/ _ \ \/ / __|
// | ||  __/>  <| |_ 
//  \__\___/_/\_\\__|
//                   

/*
ttd march2025
[]make a note about using .slice and not .substring or .substr
[]have a test that shows .slice safely going off the edge
*/











//      _       _        
//   __| | __ _| |_ __ _ 
//  / _` |/ _` | __/ _` |
// | (_| | (_| | || (_| |
//  \__,_|\__,_|\__\__,_|
//                       


export function checkSizeStartEnd(size, start, end) { if (!okSizeStartEnd(size, start, end)) toss('bounds', {size, start, end}) }
function okSizeStartEnd(size, start, end) {
	return (
		(size > 0) &&//we don't allow empty arrays or buffers
		(start >= 0) &&//start zero bytes in or more
		(start < size) &&//but not so far as to not be able to clip out at least the last byte
		(end > start) &&//start to end must clip out at least one byte
		(end <= size)//end can reach the end of the size, but cannot go beyond that
	)
}
test(() => {
	let size = 3
	ok(okSizeStartEnd(size, 0, 1))//start
	ok(okSizeStartEnd(size, 0, 3))//whole thing
	ok(okSizeStartEnd(size, 2, 3))//end

	ok(!okSizeStartEnd(size, 1, 1))//empty clip
	ok(!okSizeStartEnd(size, 2, 4))//extends beyond end
	ok(!okSizeStartEnd(size, 3, 4))//entirely beyond end
})

export function checkSame(o1, o2) {
	if (o1 !== o2) toss('round trip mismatch', {o1, o2})
}













//  _              
// | |_ __ _  __ _ 
// | __/ _` |/ _` |
// | || (_| | (_| |
//  \__\__,_|\__, |
//           |___/ 


//make sure a tag is exactly 21 letters and numbers, for the database
export function checkTagOrBlank(s) { if (!isTagOrBlank(s)) toss('data', {s}); return s }
export function isTagOrBlank(s) { return s === '' || isTag(s) }//a cell that holds a tag or the blank; === because 0 and false are not the blank
test(() => {
	ok(isTagOrBlank(''))//the blank is fine here
	ok(isTagOrBlank('21j3i1DJMw6JPkxYgTt1B'))//and so is a tag
	ok(!isTagOrBlank(' ') && !isTagOrBlank(0) && !isTagOrBlank())//but nothing in between, and nothing that only compares equal to blank
	ok(checkTagOrBlank('') === '')//passes the value through, even the blank
	ok(checkTagOrBlank('21j3i1DJMw6JPkxYgTt1B') == '21j3i1DJMw6JPkxYgTt1B')
})












//                      _                 
//  _ __ __ _ _ __   __| | ___  _ __ ___  
// | '__/ _` | '_ \ / _` |/ _ \| '_ ` _ \ 
// | | | (_| | | | | (_| | (_) | | | | | |
// |_|  \__,_|_| |_|\__,_|\___/|_| |_| |_|
//                                        

//return a random integer between and including the given minimum and maximum
//pass 0 and 1 to flip a coin, 1 and 6 to roll a dice, and so on
//https://stackoverflow.com/questions/1527803/generating-random-whole-numbers-in-javascript-in-a-specific-range
//and then chatGPT produced an indentical result in a chat starting with excel's randbetween
export function randomBetweenLight(minimum, maximum) {
	return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum
}
test(() => {
	function roll(low, high) {//test to make sure the apis are there, and sanity check them
		for (let i = 0; i < 100; i++) {
			let r1 = randomBetweenLight(low, high)
			if (r1 < low || r1 > high) return false
		}
		return true
	}
	ok(roll(0, 1))//coin
	ok(roll(1, 6))//vegas
	ok(roll(1, 20))//D20
	ok(roll(13, 19))
	ok(roll(0, 256))//byte
})

//  _               _     
// | |__   __ _ ___| |__  
// | '_ \ / _` / __| '_ \ 
// | | | | (_| \__ \ | | |
// |_| |_|\__,_|___/_| |_|
//                        

export function checkHashOrBlank(s) { if (!isHashOrBlank(s)) toss('data', {s}); return s }
export function isHashOrBlank(s) { return s === '' || isHash(s) }//a cell that holds a hash or the blank, like credential_table's hash_text
export async function hashObject(o) {//hash a plain object by what it holds rather than the order it was built in: checkPlain refuses anything printing would change, and the keys sort before printing, so equal data always gives an equal hash--including data that has been to the database and back, where postgres returns json in its own key order
	checkPlain(o)
	return await hashText(sortObjectToText(o))
}
test(() => {
	let h = 'OJW3O2W4BCQTNLXSZPFMOTMVRSAXI354UD4HIHNQC6U35ZW3QZBA'//a real hash
	ok(isHash(random32()))//and what a fresh one looks like
	ok(isHashOrBlank(h) && isHashOrBlank(''))//a real hash passes, and so does the blank
	ok(!isHashOrBlank(' ') && !isHashOrBlank('not a hash') && !isHashOrBlank(0))//but nothing in between
	ok(checkHashOrBlank(h) == h)//passes the value through
	ok(checkHashOrBlank('') === '')//even the blank
})
//hash method with await is somewhat clumsy, ttd november2025

export function random32() {//return 32 random bytes in base32, quickly making a fake new hash value for testing
	return Data({random: hash_size}).base32()
}
test(() => {
	ok(random32().length == hash_length)
})

//                                            _ 
//  _ __   __ _ ___ _____      _____  _ __ __| |
// | '_ \ / _` / __/ __\ \ /\ / / _ \| '__/ _` |
// | |_) | (_| \__ \__ \\ V  V / (_) | | | (_| |
// | .__/ \__,_|___/___/ \_/\_/ \___/|_|  \__,_|
// |_|                                          

//🎁 ergo wrap: stays here with its four words; its body already calls passwordBits, which becomes ergo's
export function passwordStrength(s) {//simple password strength meter, saying in a word what passwordBits counts
	let bits = passwordBits(s)
	if (bits < 50) return 'Weak'
	if (bits < 65) return 'Fair'
	if (bits < 80) return 'Strong'
	return 'Very Strong'//note we correctly rate a long simple password like https://www.eff.org/dice unlike everyone else
}
test(() => {
	ok(passwordStrength('password') == 'Weak')
	ok(passwordStrength('Password1') == 'Fair')//53 bits, past the 50 that ends weak
	ok(passwordStrength('Tr0ub4dor&3') == 'Strong')//68 bits
	ok(passwordStrength('correct horse battery staple') == 'Very Strong')

	ok(passwordStrength('aaaaaaaaaaa') == 'Fair')//51 bits, just over the first line
	ok(passwordStrength('aaaaaaaaaaaaaa') == 'Strong')//65 bits, exactly on the second line, which belongs to the stronger word
})
export function liveBox(s) {//move to another level by moving this, as well as the export in index.js
	//return passwordStrength(s)
}

const password_salt_size = 16//PBKDF2 uses 16 bytes of salt
const password_hash_size = 32//and produces 32 byte values (same as hash_size) because the derived key is AES-256
const password_laps = 3//run three laps of the speed test to discount a slow warmup
const password_duration_target = 500//take half a second on the user's computer to secure their password
export const password_iterations_per_cycle = 100_000//for convenience, we'll count iterations in units of 100k each

//🎁 ergo wrap: stays here; its lap times our own _pbkdf2 today, and becomes a lap of ergo's passwordHash, so _pbkdf2 can go
export async function passwordCycles() {//suggest a number of 100k iterations for PBKDF2 on this processor, 1-500
	let splits = []
	for (let i = 0; i < password_laps; i++) splits.push(await lap())
	let best = Math.min(...splits)
	if (best < 1) best = 1//even in a future with a computer this fast, never divide by zero 🕳️

	let cycles = Math.ceil(password_duration_target / best)
	if (cycles == 0) cycles = 1//minimum one cycle, but wow that's a really slow computer
	return cycles//our computed reccomended cycle count, 1-500 bounds, like hash 44 cycles (*100k= 6 million iterations) to work for 500ms on a reasonable 2025 computer; we with Moore's Law! 🏎️🖥️

	async function lap() {
		let saltData = Data({random: password_salt_size})//random salt for this speed test
		let password = Tag()//random example password cleartext
		let messageData = await sha256(Data({text: password}))

		let t = performance.now()
		await _pbkdf2({iterations: password_iterations_per_cycle, saltData, messageData})
		let duration = performance.now() - t
		return duration
	}
}
async function _pbkdf2({iterations, saltData, messageData}) {//helper function which does PBKDF2

	//first, format the password text as key material for PBKDF2
	let materia = await crypto.subtle.importKey(
		'raw',
		messageData.array(),
		{name: 'PBKDF2'},//the Password Based Key Derivation Function 2, from the fine folks at RSA Laboratories
		false,//not extractable
		['deriveBits', 'deriveKey'])

	//second, derive the key using PBKDF2 with the given salt and number of iterations
	let derived = await crypto.subtle.deriveKey(
		{name: 'PBKDF2', salt: saltData.array(), iterations, hash: 'SHA-256'},
		materia,
		{name: 'AES-GCM', length: 256},//256 bit derived key length
		true,//extractable
		['encrypt', 'decrypt'])//we use the key to securely store the password, but it also works for encryption and decryption!

	return Data({array: new Uint8Array(await crypto.subtle.exportKey('raw', derived))})//export the derived key as raw bytes
}
noop(async () => {//intentionally slow so not a part of always on unit tests
	let howToMakeASalt = Data({random: 16}).base32()//here's how you make a salt

	let h = await _pbkdf2({//test PBKDF2 directly in not exported _pbkdf2()
		iterations: 2_000,
		saltData: Data({base32: '774GOUNJC2OSI3X76LCZLPTPZQ'}),
		messageData: Data({text: '12345'})})//this is not a great password
	ok(h.base32() == 'J7SRY4JEKVNQF3DSFFDP2J6ECKJBOFEIBIMCZ7RVQNIJL5THSATA')

	let cycles = await passwordCycles()
	log(`passwordCycles() reccommends ${cycles} cycles, which is ${commas(cycles*password_iterations_per_cycle)} iterations`)

	const saltData = Data({base62: 'LjTQvbuRfidxXbw7mE0bjj'})
	async function f(expected, cycles, passwordText) {
		let t = Now()
		ok(expected == (await passwordHash({passwordText, iterations: cycles*password_iterations_per_cycle, saltData})).base32())
		log(`password hashing ${cycles} cycles took ${Now() - t}ms`)//we target 500, but it's faster, ~400 in node, ~333 in chrome
	}
	await f('EXTNMFVLHQJCEFFJHVKDXPUGBSOO4HDQXUHHKMHSB6WKX2PR2CIQ', 39, 'hi')
	await f('ALEXKRISVXSK5LCNJFA6PWE3JHDNDZGFC6X557ZJEV6WS7TY2M3Q', 40, 'hi')
	await f('GIFGRZYZW4PUMPQUH2REIARET34PDCUTGFLIAFKQ7BG3ZJW4OFFQ', 41, 'hi')
	await f('XRTVTGXEBX5TRTPQVCCUJE6SM7WOQ2XH3A5X72TJHKOR5GOVTZQA', 42, 'hi')//seemingly, easter eggs abound 🥚
})
test(() => {//canonical normalization is important when passwords might be 🇫🇷
	function b16(s) {//base16 without any normalization; Data normalizes to NFC
		let a = (new TextEncoder()).encode(s)
		return (Array.from(a, b => b.toString(16).padStart(2, '0'))).join('')
	}
	let e = 'é'//demonstration of accented unicode characters and different normalized forms in javascript
	let e1 = e.normalize('NFC')//the javascript string literal é is already in C form
	let e2 = e.normalize('NFD')//convert it into D form
	let e3 = e2.normalize('NFC')//round trip back to C form
	ok(e.length == 1 && e1.length == 1 && e2.length == 2 && e3.length == 1)
	ok(b16(e)  == 'c3a9')
	ok(b16(e1) == 'c3a9')
	ok(b16(e2) == '65cc81')//form D is different
	ok(b16(e3) == 'c3a9')
})

//                                     _        _      
//  ___ _   _ _ __ ___  _ __ ___   ___| |_ _ __(_) ___ 
// / __| | | | '_ ` _ \| '_ ` _ \ / _ \ __| '__| |/ __|
// \__ \ |_| | | | | | | | | | | |  __/ |_| |  | | (__ 
// |___/\__, |_| |_| |_|_| |_| |_|\___|\__|_|  |_|\___|
//      |___/                                          

noop(async () => {//here's how you make new keys to store one in .env and cloudflare secrets
	let s = ''
	for (let i = 0; i < 100; i++) s += '\n'+(await symmetricMakeKey()).base62()
	log(s)
})

//even more convenient with key storage, methods, type conversion, and stringification
//🎁 ergo wrap: stays here for its key and its json; its body already calls encryptData and decryptData, which become ergo's
export function encryptSymmetric(key62) {
	let keyData = Data({base62: key62})//note we keep the key in this factory function enclosure, *not* the returned object
	let o = {}
	o.encryptData = async function(clearData) { return await encryptData(keyData, clearData) }
	o.decryptData = async function(cipherData) { return await decryptData(keyData, cipherData) }

	o.encryptText = async function(clearText) { return (await encryptData(keyData, Data({text: clearText}))).base62() }
	o.decryptText = async function(cipher62) { return (await decryptData(keyData, Data({base62: cipher62}))).text() }

	o.encryptObject = async function(clearObject) { return (await encryptData(keyData, Data({text: makeText(clearObject)}))).base62() }
	o.decryptObject = async function(cipher62) { return makeObject((await decryptData(keyData, Data({base62: cipher62}))).text()) }
	return o
}
test(async () => {
	let symmetric = encryptSymmetric('gemwW4cZwMbk6AAxHrptx3W1UZMV3IRF0pZhPwiQmIN')//example key only the server knows
	let letter, envelope, opened

	letter = 'hello'//the server writes a note
	envelope = await symmetric.encryptText(letter)//seals it in an envelope and gives the envelope to the page
	opened = await symmetric.decryptText(envelope)//gets it back from the page (which couldn't read it) and opens it
	ok(letter == opened)

	letter = {//or the server has more to remember
		explanation: "Sealing information on the server to open in the next request. The page will hold the ciphertext, but won't be able to known these contents. And, our ability to reopen the envelope indicates we authored and sealed it, too.",
		expiration: Now() + (2*Time.second),//but watch out for a replay attack! always include an expiration time from the trusted server clock; an attacker could replay the envelope, but not know or change the date written inside
		number: 7,
		validated: true,
		users: ['Alice', 'Bob'],
	}
	envelope = await symmetric.encryptObject(letter)
	opened = await symmetric.decryptObject(envelope)
	ok(opened.number == 7)
	ok(opened.users.length == 2 && opened.users[1] == 'Bob')
})

//                 
//  _ __ ___  __ _ 
// | '__/ __|/ _` |
// | |  \__ \ (_| |
// |_|  |___/\__,_|
//                 

const rsa_modulus_bits = 2048//the size of the key's modulus
const rsa_public_exponent = new Uint8Array([1, 0, 1])//65537 or 0x10001, the standard public exponent, as three bytes
async function rsaMakeKeys() {//~427 byte public key, ~1,669 byte private key
	let keys = await crypto.subtle.generateKey({
		name: 'RSA-OAEP',//Rivest-Shamir-Adleman (1977) encryption with Optimal Asymmetric Encryption Padding
		modulusLength: rsa_modulus_bits,
		publicExponent: rsa_public_exponent,
		hash: {name: 'SHA-256'}},
		true,
		['encrypt', 'decrypt'])
	return {
		publicKey: Data({text: makeText(await crypto.subtle.exportKey('jwk', keys.publicKey))}),
		privateKey: Data({text: makeText(await crypto.subtle.exportKey('jwk', keys.privateKey))}),
	}
}
export async function rsaEncrypt(publicKey, plain) {
	let imported = await rsa_importKey(makeObject(publicKey.text()), ['encrypt'])
	let b = await crypto.subtle.encrypt(
		{name: 'RSA-OAEP'},
		imported,
		plain.array())
	return Data({buffer: b})
}
export async function rsaDecrypt(privateKey, cipher) {
	let imported = await rsa_importKey(makeObject(privateKey.text()), ['decrypt'])
	let b = await crypto.subtle.decrypt({name: 'RSA-OAEP'},
		imported,
		cipher.array())
	return Data({buffer: b})
}
async function rsa_importKey(key, use) {
	return await crypto.subtle.importKey(
		'jwk',
		key,
		{name: 'RSA-OAEP', hash: {name: 'SHA-256'}},
		true,
		use)
}
noop(async () => {
	let plain = await symmetricMakeKey()//recall that public and private key encryption is for encrypting symmetric keys, not long messages
	let t1 = Now()
	let keys = await rsaMakeKeys()
	let encrypted = await rsaEncrypt(keys.publicKey, plain)
	let t2 = Now()
	let decrypted = await rsaDecrypt(keys.privateKey, encrypted)
	let t3 = Now()
	ok(decrypted.base62() == plain.base62())
	log(
		'', `${t2-t1}ms to make a key and encrypt; ${t3-t2}ms to decrypt`,//50-150ms, and 1-2ms
		'', 'plain:', plain.base62(),
		'', 'encrypted:', encrypted.base62(),
		'', 'decrypted:', decrypted.base62())
})

//   ___ _   _ _ ____   _____ 
//  / __| | | | '__\ \ / / _ \
// | (__| |_| | |   \ V /  __/
//  \___|\__,_|_|    \_/ \___|
//                            

/*
The curve suite: ECDSA (Elliptic Curve Digital Signature Algorithm) signing + ECDH (Elliptic Curve Diffie-Hellman, after Whitfield Diffie and Martin Hellman's 1976 key exchange) key agreement, both on the NIST P-256 curve, all on crypto.subtle.

Five exported functions, all taking and returning Data objects:
curveMakeSigningKeys()                     generate an ECDSA P-256 keypair for signing, returns {publicKey, privateKey}
curveSign(key, message)                    sign a message with a private key, returns signature Data
curveVerify(key, signature, message)       verify a signature with a public key, returns boolean
curveMakeAgreementKeys()                   generate an ECDH P-256 keypair for key agreement, returns {publicKey, privateKey}
curveDerive(myPrivateKey, theirPublicKey)  derive a shared 32 byte secret from two parties' keys

A key is plain bytes in a Data, the numbers themselves, so it means the same thing in any language. A P-256 key is made of 32 byte numbers. A public key is a point on the curve, written the standard way in 65 bytes: the byte 4, which says both coordinates follow in full, then x, then y. A signature is 64 bytes, the two numbers r and s. A message to sign is a Data too, so the caller decides how its text becomes bytes. A private key is 97 bytes: its own public key, then its secret number, so the first 65 bytes of a private key are the public key that goes with it.

The web platform's own format for these keys is JWK, which is JSON text. Two more functions, curveJwkToKey() and curveKeyToJwk(), go between a JWK and our bytes, for a key that arrives or must leave in that form.

ECDSA and ECDH both use the P-256 curve (~128 bits of security) and SHA-256, and compose with the existing AES-256-GCM symmetric encryption (encryptData/decryptData) for the sign-then-encrypt pattern.
*/
const curve_number_size = 32//each number in a P-256 key or signature is 32 bytes, the 256 bits the curve is named for
const curve_point_full = 4//the byte that starts a public key, saying the point's x and y both follow in full
const curve_public_size = 1 + (2*curve_number_size)//65 bytes: a public key is that starting byte, then x, then y
const curve_private_size = curve_public_size + curve_number_size//97 bytes: a private key is its own public key, then its secret number

function _dataToBase64url(d) { return d.base64().replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '') }//jwk writes its numbers in the url flavor of base64, with no padding
function _base64urlToData(s) { return Data({base64: s.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - s.length % 4) % 4)}) }

//a curve key as bytes, from the web's jwk format, which is json text; give it a public key and get 65 bytes, a private key and get 97
export function curveJwkToKey(jwk) {
	let j = makeObject(jwk.text())
	if (j.kty != 'EC' || j.crv != 'P-256') toss('data')
	let x = _base64urlToData(j.x), y = _base64urlToData(j.y)
	if (x.size() != curve_number_size || y.size() != curve_number_size) toss('data')
	let publicKey = Bin(curve_public_size)
	publicKey.add(curve_point_full); publicKey.add(x); publicKey.add(y)
	if (!j.d) return publicKey.data()//a public key has no secret number
	let d = _base64urlToData(j.d)
	if (d.size() != curve_number_size) toss('data')
	let privateKey = Bin(curve_private_size)
	privateKey.add(publicKey.data()); privateKey.add(d)
	return privateKey.data()
}
//and back, a curve key's bytes to jwk json text in a Data, telling a public key from a private one by its size
export function curveKeyToJwk(key) {
	let n = curve_number_size
	let j = {kty: 'EC', crv: 'P-256'}
	let p//the public key, which is the whole of a public key and the start of a private one
	if      (key.size() == curve_public_size)  { p = key }
	else if (key.size() == curve_private_size) { p = key.clipView(0, curve_public_size); j.d = _dataToBase64url(key.clipView(curve_public_size, curve_private_size)) }
	else toss('data')
	if (p.get(0) != curve_point_full) toss('data')
	j.x = _dataToBase64url(p.clipView(1,   1+n))
	j.y = _dataToBase64url(p.clipView(1+n, 1+n+n))
	return Data({text: makeText(j)})
}
noop(async () => {//use to make new keypairs
	let s = await curveMakeSigningKeys()
	let a = await curveMakeAgreementKeys()
	log(look({
		'ECDSA P-256 keypair for signing':      {publicKey62: s.publicKey.base62(), privateKey62: s.privateKey.base62()},
		'ECDH P-256 keypair for key agreement': {publicKey62: a.publicKey.base62(), privateKey62: a.privateKey.base62()},
	}))
})

test(async () => {//sign and verify with premade keys, as they will come from access secrets
	let privateKeyData = curveJwkToKey(Data({base62: 'Up9YScOXEX9IBJ8sDX8h8bIXEX9KD75pCbP5JrkQINCtKtoQSMapTrW4BMkQU49ZNqLbMcebTtzpP6eQDa5u8XlXPNWr8YerScLaB29gPNaVRu0q8YeR8cDePtvXNHlXQuGw8YdXGKCXB29v8YdXUYaaDN1qJZ5JRKG8MbeQPtwxOa9bGLDrG3PpCrjpHNIoLN9KSJ9uGLP0Sp8h8cZXEX8uGb9pP4wwDbLeCLGoH3L4H6PmRNG2Jc5QIqLoHZoKPMwFSKGgKsLmMYag8cr'}))//a jwk of 206 bytes
	let publicKeyData = curveJwkToKey(Data({base62: 'Up9YScOXEX9IBJ8sDX8h8bLvT28xT79sPHlXQtLwNtiS7CXEahXTbLpQMPw8arh8bkrUH8x8ZL38XlXU28x8cdwPJLlCrw0Kts4H5efMbTmUb9HPZLJT4ItSYD8CZarCLLpL74pTrLMINCXB29w8YdXDrPXSbGEUJPaQJ5KSKjsG4WbRbsrIZwoMZCsSKeCL6LmJu54QsDLRadwQp9iI'}))//a jwk of 158 bytes

	let trueMessage = 'another plaintext message. file 852963, please.'
	let wrongMessage = 'another plaintext message. file 333444, please.'

	let premadeSignatureData = Data({base62: '5pinSlkiWpC73iszJtg5QUsFKcAfxP5lQaOnzEP6MeJUWiQ7ihLRNUpKzF6QiS5Zl6OhksO9Zz9jmoMSFRXlIcQI'})
	let wrongSignatureData = Data({base62: 'ZLOrDBRVT4gf5FS53He0WFNqCKp4tI2rY9fVYf5bG7ZqGQyHFjM97YCHr660soNiVvxPUuU1KkZuhUtwAia3k8'})

	let liveSignatureData = await curveSign(privateKeyData, Data({text: trueMessage}))
	ok(await curveVerify(publicKeyData, liveSignatureData, Data({text: trueMessage})))//valid
	ok(!(await curveVerify(publicKeyData, wrongSignatureData, Data({text: trueMessage}))))//wrong signature
	ok(!(await curveVerify(publicKeyData, liveSignatureData, Data({text: wrongMessage}))))//tampered message

	ok(await curveVerify(publicKeyData, premadeSignatureData, Data({text: trueMessage})))
	ok(!(await curveVerify(publicKeyData, wrongSignatureData, Data({text: trueMessage}))))
	ok(!(await curveVerify(publicKeyData, premadeSignatureData, Data({text: wrongMessage}))))
})
test(async () => {//premade ecdh keys produce the expected shared secret
	let alicePrivate = curveJwkToKey(Data({base62: 'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9MQJDIGNPCTtTZGtLwQpsZSMaKTaTwHMItG6iGZiPsIrOs0LIY0lHrLgD7SXB29w8YdXIu8wUcWrM50fGriIHsAK70hNsTwT3aYCZadQaGuE4IuKbLDTqamPrLMC3jXB29YScOXEX9IBJ8sDX8h8bIXEX8kDqT8HteuIqGBD5WxNriPZPESZk2H6iNtPwGMD2J3KtC4PAUZ5xK4ecINSXVI'}))//a jwk of 224 bytes
	let bobPublic = curveJwkToKey(Data({base62: 'Up9gPNaVRu0q8YeRNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX8lT4vkPMZsLZ9KTYWgTbzkObCoHboqRa08IM8kD5TKIsaeR3abP4okLu9c8XlXUH8x8Y0CL6LbKb9gLcarOZW9MY0IDLiPJLpPJWxSNLgObzoTbobJKCrHreYGYPg8XlXOu9t8YdXK2rpDJOXVI'}))//a jwk of 150 bytes
	let bobPrivate = curveJwkToKey(Data({base62: 'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX8lT4vkPMZsLZ9KTYWgTbzkObCoHboqRa08IM8kD5TKIsaeR3abP4okLu9c8XlXUH8x8Y0CL6LbKb9gLcarOZW9MY0IDLiPJLpPJWxSNLgObzoTbobJKCrHreYGYPg8XlXOu9t8YdXK2rpDJOXB29Z8YdXTN5eGuDXHNeJOKsDQZDZH7aEMcTXJsDQC5L9D30hRZLrM6GMD4ZqDaeeRp9iI'}))//a jwk of 224 bytes
	let alicePublic = curveJwkToKey(Data({base62: 'Up9gPNaVRu0q8YeRNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9MQJDIGNPCTtTZGtLwQpsZSMaKTaTwHMItG6iGZiPsIrOs0LIY0lHrLgD7SXB29w8YdXIu8wUcWrM50fGriIHsAK70hNsTwT3aYCZadQaGuE4IuKbLDTqamPrLMC3jXB29YScOXEX9IBJ8sDX9iI'}))//a jwk of 150 bytes

	let secretAlice = await curveDerive(alicePrivate, bobPublic)
	let secretBob = await curveDerive(bobPrivate, alicePublic)
	ok(secretAlice.base62() == secretBob.base62())
	ok(secretAlice.base62() == 'Y0N4czvmiVylHBsDiLdSMdoYiTQ394MYYLXgsgryNar8')//known value from these keys

	let evePrivate = curveJwkToKey(Data({base62: 'Up9gPNaVRu0q8YeR8bGaSbatPKkaUH8h8bGaSbatPK9eT7CXNHlXPNWr8YerScLaB29gT7ZXEX95Ip8h8cjXEX9qTJLlLK5pUbsIQtwuE2s5RNGtRuLrSZ58RbiS4zrMKwDL3LnE6ohL6DHRp8h8cZXEX8vT4wQKcTICtStTZkLTK57Qq5XQtDAIuWePbPQGr5GHbSqJ3aMDaLHBKLY8XlXOu9t8YdXK2rpDJOXB29Z8YdXSKadLpsfTsOvLZakHYaBINW6DLDsPKDMRcDXRKw2PtouQ4sgHuLEPK9eE29iI'}))//a jwk of 224 bytes
	let secretEve = await curveDerive(evePrivate, bobPublic)
	ok(secretEve.base62() != secretAlice.base62())//eve can't derive the same secret
})
test(() => {//between our bytes and the web's jwk, both ways
	let publicKey  = Data({base16: '04cfd7b9a773404a60c76636609f36d17c44ad0faaf71f622dd54ad3ab6c04540bec56eb74dcba7a2d53a87e431df9e6b4136a642e6a24b4de9cea8391252767d9'})
	let privateKey = Data({base16: '04cfd7b9a773404a60c76636609f36d17c44ad0faaf71f622dd54ad3ab6c04540bec56eb74dcba7a2d53a87e431df9e6b4136a642e6a24b4de9cea8391252767d94f8aabd9f10e29902ce92959aa2af01c3fa467105dff97d9cdfc28d9d8d9e90c'})
	let publicJwk  = '{"kty":"EC","crv":"P-256","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'
	let privateJwk = '{"kty":"EC","crv":"P-256","d":"T4qr2fEOKZAs6SlZqirwHD-kZxBd_5fZzfwo2djZ6Qw","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'

	ok(curveKeyToJwk(publicKey).text()  == publicJwk)//a public key's jwk holds x and y, the two halves of the point
	ok(curveKeyToJwk(privateKey).text() == privateJwk)//a private key's holds the same two, and d, the secret number
	ok(curveJwkToKey(Data({text: publicJwk})).base16()  == publicKey.base16())//and each reads back to the same bytes
	ok(curveJwkToKey(Data({text: privateJwk})).base16() == privateKey.base16())

	let fromPlatform = '{"crv":"P-256","ext":true,"key_ops":["verify"],"kty":"EC","x":"z9e5p3NASmDHZjZgnzbRfEStD6r3H2It1UrTq2wEVAs","y":"7FbrdNy6ei1TqH5DHfnmtBNqZC5qJLTenOqDkSUnZ9k"}'
	ok(curveJwkToKey(Data({text: fromPlatform})).base16() == publicKey.base16())//a jwk the platform exported names its uses and lists its fields in another order, and reads to the same key
})

/*
RSA vs Elliptic Curve: Choosing between the two approaches to send a private message.

RSA was published in 1977 by Ron Rivest, Adi Shamir, and Leonard Adleman, deriving its security from the difficulty of factoring large numbers. Elliptic Curve Cryptography (ECC) was independently proposed by Neal Koblitz and Victor Miller in 1985, using the discrete logarithm problem on elliptic curves to achieve equivalent security with dramatically smaller keys. Both are available in the Web Crypto API (crypto.subtle), both are secure, and both work in browsers, Node, and Workers.

The key difference is setup: RSA lets Alice send Bob a private message knowing only Bob's public key -- Alice needs no keypair of her own. She encrypts with Bob's public key, Bob decrypts with his private key, and that's it. Alice is cryptographically anonymous in the exchange. But this means Bob has no proof who sent the message -- anyone who knows his public key could have encrypted it. To add authentication, Alice would also need a separate signing keypair (ECDSA, the Elliptic Curve Digital Signature Algorithm).

With the Elliptic Curve approach using ECDH (Elliptic Curve Diffie-Hellman key agreement), both Alice and Bob need keypairs. They each derive the same shared secret from their own private key and the other's public key, then use that shared secret with AES to encrypt and decrypt. Authentication is implicit -- only Alice and Bob's specific keys could produce that shared secret. For non-repudiation (proving to a third party that Alice sent it), she also signs with ECDSA.

So RSA is simpler when you just want to drop a message in someone's mailbox -- the sender doesn't need to be set up. In practice though, most systems already have users with keypairs, so this advantage rarely applies. Once both parties have keys, the Elliptic Curve approach is preferred: P-256 keys are 150-224 bytes vs RSA-2048's ~427 byte public and ~1,669 byte private key, the security levels are matched across signing and agreement (both P-256, ~128 bits vs RSA-2048's ~112 bits), and the curve suite reuses a single set of primitives.

Both are demonstrated side by side below, sending the same message from Alice to Bob.
*/
test(async () => {//rsa approach: alice sends bob a private message using only bob's public key

	//bob has an RSA keypair--alice doesn't need one to send him a message
	let bobRsaPublic = Data({base62: 'Up9gPNaVRu0q8YeR8bLmOu9wS7IXNHlXPNWr8YerScLaB29WR6SXEX9HKr4kJr55K2rpDJOXB29gT7ZXEX9HKr4XB29m8YdXELTgSsecHqarPNLdSbW0ILWqKtwdCb9CP4waQYjlPs0MKZ5PHMiH5DCQMroUZwPPcGLS4GhOrkwIrlrJueLJ6WvPsL5MKsbKb9HQ5WWQq9DIZTNEM97QY50SZTlKsDxKKhpGtwDE456IaWVNs5gQL9BJ6WLJ5iPbLIMZLcSY5GHa5eIbWdKr5gC4IpQ69ZQbstC5TBJ6T4UZkoRKetGrL0JbsFLaT4TJDmQKa0GKsEMY0sLuTbIY9cM55EPrLWQ49PIaWbRbw2S70ZLLalLJCtJsiHN9hCsSrHq08IJD4LLagKrTcIXsXIq5gCbiT6kfSu1rCsKwQrsGLs0nDNPEHZ9mJJWVDKIqPKaeQMsCGb5AQ7exCMZrJYTrNqGhTc0sPrk0Sq5DSLGqLratTsTeU4WnDceDOL9fULaPMMeuQNaBDYaJE4ouJMDuSMlkIMaITZ9CJZGQKH8h8bKXEX90KK528cr'})//~427 bytes
	let bobRsaPrivate = Data({base62: 'Up9gPNaVRu0q8YeR8bGaOu9wS7IXNHlXPNWr8YerScLaB29WR6SXEX9HKr4kJr55K2rpDJOXB29gT7ZXEX9HKr4XB29m8YdXELTgSsecHqarPNLdSbW0ILWqKtwdCb9CP4waQYjlPs0MKZ5PHMiH5DCQMroUZwPPcGLS4GhOrkwIrlrJueLJ6WvPsL5MKsbKb9HQ5WWQq9DIZTNEM97QY50SZTlKsDxKKhpGtwDE456IaWVNs5gQL9BJ6WLJ5iPbLIMZLcSY5GHa5eIbWdKr5gC4IpQ69ZQbstC5TBJ6T4UZkoRKetGrL0JbsFLaT4TJDmQKa0GKsEMY0sLuTbIY9cM55EPrLWQ49PIaWbRbw2S70ZLLalLJCtJsiHN9hCsSrHq08IJD4LLagKrTcIXsXIq5gCbiT6kfSu1rCsKwQrsGLs0nDNPEHZ9mJJWVDKIqPKaeQMsCGb5AQ7exCMZrJYTrNqGhTc0sPrk0Sq5DSLGqLratTsTeU4WnDceDOL9fULaPMMeuQNaBDYaJE4ouJMDuSMlkIMaITZ9CJZGQKH8h8bKXEX90KK528XlXP28x8ZsuKqjrSJGwJJ5PDtiNuaNRcjlIXsIBNWKCb5bHMrqDZecKY53IKvpHcPsSYD6TuGZR70qQ3CwLJ5DLcaILZGnSXsoJrTIHtWcSJ0XKue7D3PAOtT6Hr5KKJItOuCpMJP6SZkxBKTkC6TPSJ54P6iMZvoDNLtQ55lHNaANrkPK7LYSq5QQKouIMLxTqWwOKWYPu5nMcakTL09PZGdNtTGSM8tKNPGMNDLS74sQ6roLMorOKLISuWASYTbS7DhRNIsMKaxJ5PVM796JMoDDNPoJLGtONG2EN9HE5GEOJ0FK4D7LYWbIZoED6GQENanMJ0oM4DpCrPHQZaCQ5iMc5KRcCrHMw9SbecSc5oGJWwTKTBDN9FOba7NuWuP4wOUJLJBND2QtiQceuQKeQRrSsD69sOqDvJMkCKMDmIbWlNs5HIMDtKqWxJqLwObPcIbTLSbkYS4oxMcSXB29l8YdXNu1lCN5fR6LAPs0IH6LXH38tM6juCrLIRLiQNTwC51vQcSlDL9dMa8tR7TbQ4snMK5GDM9WCL9AG6PuC3PDDrGGQLarDsecGsiKtWWE3P3H6acJcDtDaWqG7WxPcIlHuWFT3aHKbrkSMoXONLCDNGoItsWMKGZLqabQrD4OL0VM5TpPrTMQrLYUaPGPcDNSrOkTa04JrhqCM4rDtomJrhsTL0rIaTuOqLkTNCXB29o8YdXEN8vQcLsS58tU70IH4T5Pr5cQ7LrD7SkOrD3KsWFS4PGSN9CCrG0GLTIQaCwLt92TYCkCa9tKMTDTLWnSaLwIta5S5jpDM5VNroAON5sTuCsEL5lHt5KSKTZCMGBH7LvE4iR3WIPpssGKiIaPFKrwqDseLEL8pCrLcIKSwC3KuDNPNKNKoJ4WQSL90JtZvLMsBQM5pD6sHRrGMGa4tKroQG65tT4T9MLTQTJjXB29ZS28x8aGaTtG6LtaKJrllRcDIMKPBRKhwH3WFKaG7GuZvOZetD5iK6P7GsLJLNG0D30KH7DPJ3LZGtjuQtDDKZL3KLiRLL3Ja99KN9BE4sMP2s8TMemD6WkUNDvQcdlPqZtCJWYC4W3U3acLrsvR3TtJba3U4whPN0lCc08Rs94SaeqHKwxM5GFOqOoPcP4JZWqE7LNJsiKZaHP7GtMb5eHHsvPMkLLMsCBMLfPZdoSp8h8bGo8YdXGbhtNtWxLrk2GuWKPZkdM55OPZoqSZesJ75pUZs9CKedDsexKtDtMbaDLuLAJcLFMc5XIKotPr9EL6eEDaTLIse2RYWeM4CkRKoKUZvrHq0oHcenTYWcLrPdHrkJRpsqL692BKiIMiRqDPJqPgJ6ecJ7eWK3DCMaDxS50QTN0gQY0IQKiT359IJWBL7OkDtesJJ4wP75EGLP3UMDtCtwICKPWKaTcQKaMKMsY8XlXSMZXEX8oLbaIH45OE3GcU6ZpCLIsM4OvLcLvQtTvG3DHJL1rJLLOLsaAQN9NP6PmELLACZaHHK9XJs50DtiL5PgDZwZEN9cE4kMP5IuHr9CPtD6KMkLQJZoL4zlQZedIrauRqWJKa0lGbeCH7GIHaeQGs9gT6PuPpskE6WnS4TBDYaADa9uTq0qS7aYJcKkPM9IPrTvJ4OlKJakU50HD70mGZWQGtGbNsTrRc9gSrDu8cr'})//~1,669 bytes

	//alice encrypts a message using bob's public key--no keypair of her own needed
	let message = 'Dear Bob, the documents are in the top drawer.'
	let encrypted = await rsaEncrypt(bobRsaPublic, Data({text: message}))

	//bob decrypts with his private key
	let decrypted = (await rsaDecrypt(bobRsaPrivate, encrypted)).text()
	ok(decrypted == message)

	//but bob has no proof alice sent this--anyone with his public key could have encrypted it
	//to prove it's from alice, she would also need a signing keypair (ECDSA) and sign the message separately
})
test(async () => {//curve approach: same message, but both alice and bob have keypairs

	//both alice and bob have ECDH keypairs--note these are much smaller than RSA keys
	let aliceAgree = await curveMakeAgreementKeys()
	let bobAgree = await curveMakeAgreementKeys()

	let message = 'Dear Bob, the documents are in the top drawer.'

	//alice derives the shared secret and encrypts
	let sharedKey = await curveDerive(aliceAgree.privateKey, bobAgree.publicKey)
	let envelope = await encryptData(sharedKey, Data({text: message}))

	//bob derives the same shared secret and decrypts
	let sharedKeyBob = await curveDerive(bobAgree.privateKey, aliceAgree.publicKey)
	let decrypted = (await decryptData(sharedKeyBob, envelope)).text()
	ok(decrypted == message)

	//bob already knows only alice could have sent this--only their two keypairs produce this shared secret
	//no separate signing step needed for mutual authentication, though alice would still add ECDSA for non-repudiation
})

//        __       __  ____  _____  ___    _        _         
//  _ __ / _| ___ / /_|___ \|___ / ( _ )  | |_ ___ | |_ _ __  
// | '__| |_ / __| '_ \ __) | |_ \ / _ \  | __/ _ \| __| '_ \ 
// | |  |  _| (__| (_) / __/ ___) | (_) | | || (_) | |_| |_) |
// |_|  |_|  \___|\___/_____|____/ \___/   \__\___/ \__| .__/ 
//                                                     |_|    

//exported for demonstration components only, ttd february

//  _               _                   _     
// | |__   __ _ ___| |__   ___ __ _ ___| |__  
// | '_ \ / _` / __| '_ \ / __/ _` / __| '_ \ 
// | | | | (_| \__ \ | | | (_| (_| \__ \ | | |
// |_| |_|\__,_|___/_| |_|\___\__,_|___/_| |_|
//                                            
// https://en.wikipedia.org/wiki/Hashcash
	/*
	ttd november2025, but to use this you'd have to add the bucket of easy puzzles improvement:
	Generate N=10 independent nonces and mine them in parallel at easier difficulty (reduce by ~log₂(N) bits). Take the first 10 solutions that complete and abort the rest using AbortController - just check signal?.aborted in your tight loop and return null when cancelled. This works because you're racing independent attempts: fast winners finish while unlucky slow ones get cancelled, giving much tighter timing variance.
	With N=10, your variance drops ~3x: instead of "50% chance of 2x longer/shorter", you get "50% chance of ~20% longer/shorter". For 1 second target with N=10 proofs, use difficulty=10 for individual proofs (vs difficulty=14 for a single proof). Each proof averages ~10ms, so 10 proofs ≈ 100ms total with predictable timing.
	*/













//  _     _          __                _   _                 
// | |__ (_) __ _   / _|_ __ __ _  ___| |_(_) ___  _ __  ___ 
// | '_ \| |/ _` | | |_| '__/ _` |/ __| __| |/ _ \| '_ \/ __|
// | |_) | | (_| | |  _| | | (_| | (__| |_| | (_) | | | \__ \
// |_.__/|_|\__, | |_| |_|  \__,_|\___|\__|_|\___/|_| |_|___/
//          |___/                                            

//multiply and divde like fraction([top1, top2], [bottom1, bottom2]) with numerator and denominator arrays
//given elements must all be 0+ integers of type number
//takes and returns integers that are small enough to fit safely in number
//but, uses BigInt internally in case the multiplication would cause an overflow
export function fraction_old_design(tops, bottoms) {

	//starting BigInt numerator and denominator
	let n = 1n
	let d = 1n

	//multiply
	tops.forEach(   i => { checkInt0(i); n *= _toBig(i) })
	bottoms.forEach(i => { checkInt0(i); d *= _toBig(i) })

	//divide and return answer set
	if (d == 0) toss('divide by zero', {tops, bottoms, d})//very important
	let whole            = _toInt(n / d)//convert back to number, throwing bounds if too big
	let remainder        = _toInt(n % d)
	let decimal          = Number(n) / Number(d)
	let decimalRemainder = decimal - Math.floor(decimal)
	return {whole, remainder, decimal, decimalRemainder}
}
function _toBig(n) {
	return typeof n == 'bigint' ? n : BigInt(n)
}
function _toInt(b) {
	if (b < Number.MIN_SAFE_INTEGER || b > Number.MAX_SAFE_INTEGER) toss('bounds', {b})//unlike * and /, < and > work fine between b which is BigInt, and the max and min which are type number
	return Number(b)
}
test(() => {

	ok(typeof _toBig(5)  == 'bigint')//convert
	ok(typeof _toBig(5n) == 'bigint')//pass through unchanged

	let f = fraction([2, 5], [3])
	ok(f.quotient == 3 && f.remainder == 1)
	
	f = fraction([1, 0], [1])//multiply by zero is ok
	ok(f.quotient == 0 && f.remainder == 0)
})












//multiply and divide like fraction([top1, top2], [bottom3])
//takes integer values in numbers, strings, or bignums, and returns answer object of bignums
export function fraction(tops, bottoms) {
	let o = {numerator: 1n, denominator: 1n}
	tops.forEach(   i => { o.numerator   *= big(i) })
	bottoms.forEach(i => { o.denominator *= big(i) })
	if (o.denominator != 0) {
		o.success = true
		o.quotient  = o.numerator / o.denominator
		o.remainder = o.numerator % o.denominator
	}
	return o
}
//compute base^exponent
//takes integer values in numbers, strings, or bignums, and returns bignum
export function exponent(base, exponent) {
	return big(base) ** big(exponent)
}

//given an integer value in a String, Number, or BigInt, convert it into a Number
//checks that value is a whole integer in the safe range
export function int(o) {
	let type = typeof(o)
	if (type == 'number') {
		let n = o                                                     //given a number
		if (!Number.isInteger(n))     toss('number not integer',  {n})//check integer value
		if (!integerIsInSafeRange(n)) toss('number out of range', {n})//check safe range
		let s = n+''                                                  //convert to string
		if (!textLooksLikeInteger(s)) toss('number not digits',   {n})//to check string digits
		return n                                                      //no conversion necessary
	} else if (type == 'string') {
		let s = o                                                     //given a string
		if (!textLooksLikeInteger(s)) toss('string not digits',   {s})//check string digits
		let b = BigInt(s)                                             //convert to bigint
		if (!integerIsInSafeRange(b)) toss('string out of range', {s})//to check safe range
		let n = Number(b)                                             //convert string to bigint to number
		return n
	} else if (type == 'bigint') {
		let b = o                                                     //given a bigint
		if (!integerIsInSafeRange(b)) toss('bigint out of range', {b})//check safe range
		let n = Number(b)                                             //convert to number
		return n
	} else {
		toss('type', {o})
	}
}
//given an integer value in a String, Number, or BigInt, convert it into a BigInt
//checks that value is a whole integer; allows beyond safe range in strings and bigints
export function big(o) {
	let type = typeof(o)
	if (type == 'number') {
		let n = o                                                     //given a number
		if (!Number.isInteger(n))     toss('number not integer',  {n})//check integer value
		if (!integerIsInSafeRange(n)) toss('number out of range', {n})//check safe range
		let s = n+''                                                  //convert to string
		if (!textLooksLikeInteger(s)) toss('number not digits',   {n})//to check string digits
		let b = BigInt(n)                                             //convert to bigint
		return b
	} else if (type == 'string') {
		let s = o                                                     //given a string
		if (!textLooksLikeInteger(s)) toss('string not digits',   {s})//check string digits
		let b = BigInt(s)                                             //convert to bigint
		return b
	} else if (type == 'bigint') {
		let b = o                                                     //given a bigint
		return b                                                      //no checks or conversion necessary
	} else {
		toss('type', {o})
	}
}
test(() => {
	ok(int(0)   === 0)//zero as number, string, and bigint
	ok(int('0') === 0)
	ok(int(0n)  === 0)
	ok(int(-1) === -1)//numbers
	ok(int(5)  === 5)
	ok(int('789') === 789)//strings
	ok(int('-50') === -50)
	ok(int(3000n) === 3000)//bigint

	ok(big(0)   === 0n)//zero as number, string, and bigint
	ok(big('0') === 0n)
	ok(big(0n)  === 0n)
	ok(big(-1) === -1n)//numbers
	ok(big(5)  === 5n)
	ok(big('789') === 789n)//strings
	ok(big('-50') === -50n)
	ok(big(3000n) === 3000n)//bigint
})

function integerIsInSafeRange(i) {
	return i >= Number.MIN_SAFE_INTEGER && i <= Number.MAX_SAFE_INTEGER
}
function textLooksLikeInteger(s) {
	return s === '0' || /^-?[1-9]\d*$/.test(s)
}
test(() => {
	ok(textLooksLikeInteger('0'))
	ok(textLooksLikeInteger('5'))
	ok(textLooksLikeInteger('10'))
	ok(textLooksLikeInteger('-1'))
	ok(textLooksLikeInteger('-721'))

	ok(!textLooksLikeInteger(''))
	ok(!textLooksLikeInteger(' '))
	ok(!textLooksLikeInteger('01'))//leading zeroes not allowed
	ok(!textLooksLikeInteger('00'))
	ok(!textLooksLikeInteger('--5'))
	ok(!textLooksLikeInteger('--'))
	ok(!textLooksLikeInteger('5.0'))//non digit characters other than one leading minus not allowed
})



























//  _                             _   _                       _       _         _ _ _                 _     
// | |_ __ _  __ _  __ _  ___  __| | | |_ ___ _ __ ___  _ __ | | __ _| |_ ___  | (_) |_ ___ _ __ __ _| |___ 
// | __/ _` |/ _` |/ _` |/ _ \/ _` | | __/ _ \ '_ ` _ \| '_ \| |/ _` | __/ _ \ | | | __/ _ \ '__/ _` | / __|
// | || (_| | (_| | (_| |  __/ (_| | | ||  __/ | | | | | |_) | | (_| | ||  __/ | | | ||  __/ | | (_| | \__ \
//  \__\__,_|\__, |\__, |\___|\__,_|  \__\___|_| |_| |_| .__/|_|\__,_|\__\___| |_|_|\__\___|_|  \__,_|_|___/
//           |___/ |___/                               |_|                                                  

//custom tagged template literal function; use like safefill`A message for ${name} about ${thing}`
//just like the default template literal, with an additional check to require non-blank strings
//important for being sure you're hashing the text you think you are hashing (you can't tell from looking at the hash value!)
export function safefill(words, ...fields) {//strings is not lines, it's the literal text pieces between the ${} interpolations.
	for (let field of fields) checkSafeFill(field)
	let s = words[0]//fill in the blanks to build the string the same way javascript does
	for (let i = 0; i < fields.length; i++) s += fields[i] + words[i + 1]
	return checkSafeFill(s)//make sure the finished text also passes, blocks blank template, essentially
}
function checkSafeFill(s) {
	checkText(s)//must be a string that is not blank, with no whitespace at either end, and...
	if (/[\r\n\t]|  /.test(s)) toss('check', {s})//must not have tabs, newlines, or double spaces
	if (s == '[object Object]') toss('check', {s})//must not look like an object incorrectly turned into a string
	if (s == '[object Promise]') toss('check', {s})
	return s
}
test(() => {//calls to trail are like trailAdd(`Thing ${s} just happened`) assuming s is the correct string; but if it's an object or promise js will just call .toString() on it, trailAdd will add a row with a hash, and then we won't be able to find that hash later! so we must guard against this, as it's quite possible and would be difficult to spot!

	//first, let's just obvserve how things can go wrong with js template literals
	let s = 'hi'
	let b = ''//blank
	let i = 19
	let f = 10/3
	let o = {n: 7}
	let a = ['a', 'b']
	let p = Promise.resolve('done')//born resolved, but to get done you have to await p
	let u = undefined
	let n = null
	ok(`string: ${s} blank: ${b} and int: ${i} are ok for a trail message; float: ${f}, object: ${o}, array: ${a}, promise: ${p}, undefined: ${u}, and null: ${n} would make a mess` == 'string: hi blank:  and int: 19 are ok for a trail message; float: 3.3333333333333335, object: [object Object], array: a,b, promise: [object Promise], undefined: undefined, and null: null would make a mess')

	//sanity check our trail custom tagged template literal function
	ok(safefill`W` == 'W')//only word
	ok(safefill`${'S'}` == 'S')//only space
	let name1 = 'Alice'
	let name2 = 'Bob'
	ok(safefill`Hello ${name1} and ${name2}` == 'Hello Alice and Bob')

	//play around with watching it throw if you pass it blank or a non string
	if (false) safefill`here ${name2} put in something ${p} that blows up from above`
})

//ttd november2025, ok now at last you've got deindent finished in the bike shed, you could look around to see where you can use it to improve code readability

















//                  _       __ _                _ 
//  _   _ _ __   __| | ___ / _(_)_ __   ___  __| |
// | | | | '_ \ / _` |/ _ \ |_| | '_ \ / _ \/ _` |
// | |_| | | | | (_| |  __/  _| | | | |  __/ (_| |
//  \__,_|_| |_|\__,_|\___|_| |_|_| |_|\___|\__,_|
//                                                

//use always with typeof, like "defined(typeof x)"
export function defined(t) { return t != 'undefined' }//use like if (defined(typeof x))
test(() => {
	/*
	let's say you're dealing with a in your code
	but there are some environments where a won't be defined
	to do this safely, use:
	*/
	ok(!defined(typeof n1))//n1 is never mentioned, not defined
	/*
	there isn't a way to make this just defined(n1)
	because the function call will try to read n1
	and the system will throw you a ReferenceError
	*/
	let n2
	ok(!defined(typeof n2))//n2 is letted but not set, not defined

	let n3 = null
	ok(defined(typeof n3))//n3 is set to null, falsey but yes, defined

	let n4 = undefined
	ok(!defined(typeof n4))//here's how you return a reference to undefined

	/*
	great, now let's say that you need to look deep somewhere
	the first part and later parts may or may not be defined

	o1 is not mentioned
	o2 is mentioned and empty
	*/
	let o2 = {}
//o1//throws 'ReferenceError: o1 is not defined'
	o2//reference ok
	o2.d1//go down into something that doesn't exist is ok
	ok(!o2.d1)//and what you get is falsey
	//now let's try to go down twice
//o2.d1.d2//throws 'TypeError: cannot read properties of undefined'

	/*
	more real example where we're trying to get value v1 from deep somewhere
	*/
	let v1
//v1 = o1?.d1?.d2//throws because o1 isn't defined
//v1 = o2.d1.d2//throws, obviously
	v1 = o2?.d1?.d2//works fine, but only if you are sure o2 is defined
	if (defined(typeof o1)) v1 = o1?.d1?.d2//runs fine, this is the proper use
})

//it's important to always remember to use if (given(p)) not if (p) when detecting if you got passed a named dereferenced parameter!
export function given(r) { return r !== undefined }
test(() => {
	function f({p1}) {//consider this function that follows the pattern of taking named, frequently optional, parameteres. this is a helpful pattern, and you're using it more and more. but you have to be careful discerning a parameter omitted, and a parameter passed but with a falsey value!!!
		let found = 0
		if (p1) found++//you can't do this! if p1 is a given, but blank, string "", it's falsey so we will think we weren't passed anything!
		if (given(p1)) found++//instead, use the given() helper function, which can find it
		return found//how many times we found the given parameter
	}

	//using given() is necessary for strings
	ok(f({}) == 0)//actually not given
	ok(f({p1: ''}) == 1)//giving value blank: if (p1) can't find it, but if (given(p1)) can, so use that
	ok(f({p1: 'v'}) == 2)//if does work if it's not blank

	//that's really all you need to do: just remember if (given(p)); everything below is just going deeper into how javascript works...

	//note that empty arrays and objects, unlike strings, are truthy, so if() and given() both can find them
	ok(f({p1: []}) == 2)
	ok(f({p1: {}}) == 2)

	//given() is necessary for not just strings, but other possibly passed parameters with falsey values, like boolean, number, and null
	ok(f({p1: false}) == 1)
	ok(f({p1: 0})     == 1)
	ok(f({p1: null})  == 1)//1 here indicates if(given(p1)) could find p1 and if(p1) erroneously could not!

	//so, that's likely all we need here, but to explore further...
	//note that, after dereferencing, there is no way to distinguish between a passed value undefined and an omitted parameter
	let p1//leave undefined
	let p2 = 'B'
	ok(f({p1, p2}) == 0)//passed, but not defined: neither if() nor given() can find it
	ok(f({    p2}) == 0)//no way to tell the line above apart from this one

	//so let's say we ran into a situation where we *really* needed to do that
	//inherent to destructuring, there’s no way to distinguish between an omitted property and one that’s been set to undefined
	//so don't destructure right away; get a reference to the given object c to examine, and then in the next line destructure it:
	function f2(c) {//get the given object as c, first
		const {p1} = c//and destructure in the first line, rather than in the zeroth line
		let found = 0
		if ('p1' in c) found++//now you can use the in operator on c with "p1", the name of a parameter we're looking for
		if (given(p1)) found++//second most severe method, good enough for blank strings, at least
		if (p1)        found++//third most, not good enough
		return found
	}
	ok(f2({}) == 0)//actually omitted, finding p1 0 times here is correct

	//in these examples, only the in operator is able to find p1
	ok(f2({p1})            == 1)//mentioned and undefined
	ok(f2({p1: undefined}) == 1)//set to undefined, only the in operator can find it

	//making things a little easier, in and given both work for these present, but falsey, parameters
	ok(f2({p1: 0})     == 2)//falsey values additionally detected by our given() helper function
	ok(f2({p1: false}) == 2)
	ok(f2({p1: null})  == 2)
	ok(f2({p1: ''})    == 2)//the important-to-detect given blank string that lead us here!

	//empty arrays and objects aren't falsey, so now three methods: in, given, and if, all find p1
	ok(f2({p1: []}) == 3)//empty objects and arrays work with just if()
	ok(f2({p1: {}}) == 3)

	//and, of course, if the value isn't falsey, everybody finds it
	ok(f2({p1: 'A'}) == 3)//and truthy values are detected all ways, of course
	ok(f2({p1: 720}) == 3)//and truthy values are detected all ways, of course
})




















//                                                            _ _             
//  ___  __ _ _   _  __ _ _ __ ___    ___ _ __   ___ ___   __| (_)_ __   __ _ 
// / __|/ _` | | | |/ _` | '__/ _ \  / _ \ '_ \ / __/ _ \ / _` | | '_ \ / _` |
// \__ \ (_| | |_| | (_| | | |  __/ |  __/ | | | (_| (_) | (_| | | | | | (_| |
// |___/\__, |\__,_|\__,_|_|  \___|  \___|_| |_|\___\___/ \__,_|_|_| |_|\__, |
//         |_|                                                          |___/ 

/*
PostgreSQL and MySQL don't have the same requirements for escaping string values,
nor the same list of dangerous characters, even.

npm modules that can escape text or assemble queries either:
-want to connect to a real database to send the query, or
-expect to be server side on node and don't work with es6 modules
or both!

Supabase doesn't support grouping statements into a transaction.
And so, the road has led us here--to assembling raw SQL. Katy, bar the door!

A very short list of acceptable characters, letters, numerals, -_,.?!@# and space,
allow emails and common page text to be unaffected.
Everything else gets turned into base 16 bytes using JavaScript's universal and default UTF-8
These byte blocks appear in square braces, like end of line[0a]
"In PostgreSQL and MySQL, square brackets do not have any special meaning in standard SQL syntax." ChatGPT assures me.

SQL injection attacks are scary, and 𐌊𐌉𐌃𐌔 Ꝋ𐌍 𐌉𐌍𐌔𐌕𐌀Ᏽ𐌐𐌀𐌌 are weird!
But fear not: from the back of the bike shed, square encoding will protect us.
*/

export function squareEncode(s) { let e = _squareEncode(s); checkSame(s, _squareDecode(e)); return e }
export function squareDecode(s) { let d = _squareDecode(s); checkSame(s, _squareEncode(d)); return d }
test(() => {
	ok(squareEncode('') == '')//round trip testing is built in
	ok(squareEncode('x') == 'x')
	ok(squareEncode(':') == '[3a]')
	ok(squareEncode('x:') == 'x[3a]')
	ok(squareEncode(':x') == '[3a]x')
	ok(squareEncode('x:x') == 'x[3a]x')
	ok(squareEncode(':x:') == '[3a]x[3a]')
	ok(squareEncode('a:b:c') == 'a[3a]b[3a]c')

	ok(squareEncode("Question? Exclimation! Colon: semi; then pi|pe. Comma, we'll \"quote\" name@example.com <tag> (parenthesis) {curl} [square] slash/back\\ `tick` 1+1=2, 2*2=4 til~de hy-phen under_score #hashtag $cashtag 100% carrot^ you&me") == 'Question? Exclimation! Colon[3a] semi[3b] then pi[7c]pe. Comma, we[27]ll [22]quote[22] name@example.com [3c]tag[3e] [28]parenthesis[29] [7b]curl[7d] [5b]square[5d] slash[2f]back[5c] [60]tick[60] 1[2b]1[3d]2, 2[2a]2[3d]4 til[7e]de hy-phen under_score #hashtag [24]cashtag 100[25] carrot[5e] you[26]me')
	ok(squareEncode('Hello is cześć in Polish, 你好 in Chinese, 안녕하세요 in Korean, こんにちは in Japanese, and مرحبا in Arabic') == 'Hello is cze[c59bc487] in Polish, [e4bda0e5a5bd] in Chinese, [ec9588eb8595ed9598ec84b8ec9a94] in Korean, [e38193e38293e381abe381a1e381af] in Japanese, and [d985d8b1d8add8a8d8a7] in Arabic')
	ok(squareEncode('💘🍓 𝓗єŁ𝓁𝕆 ⛵😾') == '[f09f9298f09f8d93] [f09d9397d194c581f09d9381f09d9586] [e29bb5f09f98be]')	

	ok(squareEncode(`\ttab and\r\nnext line`) == '[09]tab and[0d0a]next line')//intentionally uses windows newline
	ok(squareEncode('[[[][][][]]][][[]') == '[5b5b5b5d5b5d5b5d5b5d5d5d5b5d5b5b5d]')
})

//exported functions above include round trip tests; helper functions below do not
function textToBase16(s) { return Data({text: s}).base16() }
function base16ToText(s) { return Data({base16: s}).text() }

function _squareEncode(s) {
	let encoded = ''
	let outside = true//start outside a stretch of unsafe characters
	for (let c of s) {//if you do let i and s.length surrogate pair characters get separated; see below
		let safe = squareSafe1(c)
		if (outside) {//we've encountered this new character c from a safe area
			if (safe) {//and it's safe
				encoded += c//add it and keep going
			} else {//but it's unsafe!
				encoded += '[' + textToBase16(c)//start the box and put c in it
				outside = false//move into the square braces
			}
		} else {//we've encountered this new character c from inside an unsafe area
			if (safe) {//but now this one is safe!
				encoded += ']' + c//end the box and put c after it
				outside = true
			} else {//and this new character is also unsafe
				encoded += textToBase16(c)
			}
		}
	}
	if (!outside) encoded += ']'//close the box if we ended outside it
	return encoded
}
function _squareDecode(s) {
	checkSquare(s)
	let a = s.split(/[\[\]]/)//split on [ or ]
	if (a.length % 2 == 0) toss('data', {s, a})//make sure any braces are closed

	let b = ''//we're going to turn the whole thing into base 16
	for (let i = 0; i < a.length; i++) {//encoded text is boring so it's ok to loop the old fashioned way
		let p = a[i]//get this part
		let inside = i % 2//parts alternate already in base16 or not
		if (inside) {
			b += p//just add this part
		} else {
			b += textToBase16(p)//turn this part into base 16 and add it
		}
	}
	let decoded = base16ToText(b)//now that it's all base 16, convert it back to text all at once
	return decoded
}

export function checkSquare(s) { return squareSafe2(s) }//quickly check that s looks like properly square encoded text
/*
alphabet1 is characters that do not need to be square encoded, safe to let pass through
alphabet2 is characters that can appear in propertly square encoded text, safe to try to decode

squareSafe1(character) is for raw text, and returns true if we don't need to encode this character
squareSafe2(string) is for encoded text, and returns true if there are only the characters that should be there
*/
const squareAlphabet1 =   '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz -_,.?!@#'
const squareAlphabet2  = '[]0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz -_,.?!@#'
let squareSet1, squareSet2//make once on first use
function squareSafe1(c) {
	if (!squareSet1) squareSet1 = new Set(squareAlphabet1)
	return squareSet1.has(c)//very fast lookup
}
function squareSafe2(s) {
	if (typeof s != 'string') toss('data', {s})//instead of checkText, which doesn't allow blank
	if (!squareSet2) squareSet2 = new Set(squareAlphabet2)
	for (let i = 0; i < s.length; i++) {//olde fashioned loop is faster because no es6 iterator
		if (!squareSet2.has(s[i])) toss('data', {s, i})
	}
}
test(() => {
	ok(squareSafe1('a'))
	ok(squareSafe1(' '))
	ok(squareSafe1('@'))

	ok(!squareSafe1('\t'))//tab
	ok(!squareSafe1('牛'))//cow
	ok(!squareSafe1('😄'))//smiley emoji
	ok(!squareSafe1('𝓗'))//instagram nonsense which also happens to be a surrogate pair

	ok(!squareSafe1('ab'))//giving it two characters
	ok(!squareSafe1(''))//and blank
})
test(() => {
	squareSafe2('')//valid square encoded text can be blank
	squareSafe2('hello')
	squareSafe2('key[3a] value')
})

//coding all this, you found out that s.length and s[i] don't work on all text!
//instead, use arrays below for length, and loop as above with "for (let c of s) {..."
export function correctLength(s) {
	return Array.from(s).length
}
test(() => {
	ok('H'.length == 1)
	ok(correctLength('') == 0)
	ok(correctLength('H') == 1)
	ok(correctLength('He') == 2)

	ok('𝓗'.length == 2)//length is wrong because this charcter gets represented as a surrogate pair
	ok(correctLength('𝓗') == 1)//our function measures it correctly
	ok(correctLength('A 𝓗𝓮𝓵𝓵𝓸 is Hello') == 16)
})
//ttd april2025, not using this, remove















//                  
//  ___  __ _ _   _ 
// / __|/ _` | | | |
// \__ \ (_| | |_| |
// |___/\__,_|\__, |
//            |___/ 

export function say(...a) {//turn anything into text, always know you're dealing with a string
	let s = '';
	for (let i = 0; i < a.length; i++) {
		s += (i ? ' ' : '') + (a[i]+'')//spaces between, not at the start
	}
	return s
}
test(() => {
	ok(say() == '')
	ok(say('a') == 'a')
	ok(say('a', 'b') == 'a b')
	ok(say(7) == '7')
	let o = {};
	ok(say(o.notThere) == 'undefined')
})
//ttd april2025, not using this, remove

//  _             _    
// | | ___   ___ | | __
// | |/ _ \ / _ \| |/ /
// | | (_) | (_) |   < 
// |_|\___/ \___/|_|\_\
//                     

const lookDepthLimit = 6//this many tabs indented, arrays and objects will be "[⭳⭳⭳] ‹12›"
const lookStringLimit = 2048//shorten lines of composed text with ... beyond this length
const lookFunctionLimit = 64//shorten lines of function code with ... beyond this length
const lookKeysOptions = {
	includeInherited:     false,
	includeNonEnumerable: false,
	includePrototypeOf:   false
}//even with all these options off, look still finds null and function members, which json stringify does not

export function look(...a) {//group multiple arguments like look(1, 2, 3) into an array
	let c
	if      (a.length == 0) c = lookDeep(undefined, 0, lookDepthLimit)//so look() is still undefined
	else if (a.length == 1) c = lookDeep(a[0],      0, lookDepthLimit)//unwrap a single argument, this is the most common use
	else                    c = lookDeep(a,         0, lookDepthLimit)//treat multiple arguments as though we passed them in an array
	return c.trimEnd()
}
function lookDeep(o, depth, depthLimit) {//depth is the depth of o, 0 on the margin at the start
	let r = lookForType(o)
	let c = ''
	if (r.container) {
		if (depth < depthLimit) {//1 container, dive deeper because we're not yet at our depth limit
			c += '  '.repeat(depth) + r.container[0] + lookSayLength(r.n) + '\n'
			for (let k of lookKeys(o, lookKeysOptions)) { let v = o[k]//k is a property name in o, and v is its value
				let margin         = '  '.repeat(depth+1)
				let functionPrefix = (lookForType(v).type == 'function') ? '()' : ''
				let parameterName  = (r.container != '[]') ? `${k}${functionPrefix}: ` : ''
				let value          = lookDeep(v, depth+1, depthLimit).trimStart()//recurses!
				c += margin + parameterName + value
			}
			c += `${'  '.repeat(depth)}${r.container[1]}\n`
		} else {//2 container but we're at depth limit
			c += `${r.container[0]}⭳⭳⭳${r.container[1]}${lookSayLength(r.n)}`
		}
	} else {//3 not a container
		c += '  '.repeat(depth) + (r.show ? r.show : r.type) + lookSayLength(r.n)
	}
	return c.split('\n').map(line => line.trimEnd()).filter(line => line.length > 0).join('\n')+'\n'//remove blank lines and get one newline at the end
}
function lookSayLength(n) { return n > 9 ? ` ‹${n}›` : '' }//9 and smaller count them yourself!

function lookKeys(o, options) {
	let keys = []
	if (o instanceof Error) {//error is a container, but we handle it here as a special case
		_customErrorKeys.forEach(possibleKey => {//with this white list of key names, watch and time are custom for toss
			if (possibleKey in o) {
				keys.push(possibleKey)
			}
		})
	} else {//array or object
		keys = options.includeNonEnumerable ? Object.getOwnPropertyNames(o) : Object.keys(o)
		if (options.includeInherited) {
			for (let key in o) {
				if (!keys.includes(key)) { keys.push(key) }//avoid duplicates
			}
		}
		if (options.includePrototypeOf) {
			let prototypeKeys = lookKeys(Object.getPrototypeOf(o), {
				includeInherited:     options.includeInherited,//same options as we were called with
				includeNonEnumerable: options.includeNonEnumerable,
				includePrototypeOf:   false})//but false to not loop forever
			prototypeKeys.forEach(key => { if (!keys.includes(key)) keys.push(key) })
		}
	}
	return keys
}
test(() => {
	let supreme = {includeInherited: true, includeNonEnumerable: true, includePrototypeOf: true}
	let pepperoni = {includeInherited: true, includeNonEnumerable: true, includePrototypeOf: false}
	let cheese = {includeInherited: false, includeNonEnumerable: false, includePrototypeOf: false}

	let o = {k1:5, k2:7}
	ok(lookKeys(o, cheese)+'' == 'k1,k2')

	let a = ['a', 'b', 'c']
	ok(lookKeys(a, cheese)+'' == '0,1,2')
	ok(lookKeys(a, pepperoni)+'' == '0,1,2,length')
	ok(lookKeys(a, supreme).length > 40)//here's where you get the methods like slice, sort, splice, includes, indexOf, and more
})

function lookForType(q) {
	let r     = look10Null(q)
	if (!r) r = look20Primitive(q)
	if (!r) r = look30Instance(q)
	if (!r) r = look40Data(q)
	if (!r) r = look50Containers(q)//if q survives this gauntlet, we treat it as an object
	return r//so at this point, r will always be set
}
function look10Null(q) {
	if (q === null) return { type: 'null' }//triple equals for type and value
	else return null//these functions return null so the next one continues the search
}
test(() => {
	ok(look10Null(null))//detects null and only null, not
	ok(!look10Null())//empty parameter
	ok(!look10Null({}))//empty object
	ok(!look10Null([]))//and array
	ok(!look10Null(''))//blank string
	ok(!look10Null(0))//zero number
	ok(!look10Null(false))//false boolean
})
function look20Primitive(q) {
	let t = typeof q//if javascript were well designed, this would work for everything
	switch (t) {
		case 'undefined': return {type: t}
		case 'boolean':   return {type: t, show: q+''}//show type and value as 'true' or 'false'
		case 'number':    return {type: t, show: q+''}//works fine with int, float, NaN, Infinity
		case 'bigint':    return {type: t, show: q+'n'}//show with trailing n like a BigInt literal
		case 'string':    return {type: t, show: lookSayString(q),   n: q.length}//also report the string's length
		case 'function':  return {type: t, show: lookSayFunction(q), n: q.toString().length, suffix: '()'}//n shows code length, suffix is for display to be like 'propertyName(): functionCode() {...'
		default:          return null//keep looking
	}
}
test(() => {
	ok(look20Primitive().type == 'undefined')
	let notDefined//named here, not defined
	ok(look20Primitive(notDefined).type == 'undefined')
	ok(look20Primitive(false).type == 'boolean')
	ok(look20Primitive(5).type == 'number')
	ok(look20Primitive(5n).type == 'bigint')
	ok(look20Primitive('').type == 'string')
	ok(look20Primitive(checkText).type == 'function')
})
function look30Instance(q) {
	if      (q instanceof RegExp)    return {type: 'RegExp'}//after those, we have to use instanceof
	else if (q instanceof Date)      return {type: 'Date',  show: q.toISOString()}
	else if (q instanceof Promise)   return {type: 'Promise'}
	else if (q instanceof Map)       return {type: 'Map', n: q.size}//you can get the number of items in these
	else if (q instanceof Set)       return {type: 'Set', n: q.size}
	else if (q instanceof WeakMap)   return {type: 'WeakMap'}//but can't get the size of the weak ones
	else if (q instanceof WeakSet)   return {type: 'WeakSet'}
	else if (q instanceof CryptoKey) return {type: 'CryptoKey'}
	else return null
}
test(async () => {
	ok(look30Instance(/abc/).type == 'RegExp')
	ok(look30Instance(new Promise((resolve, reject) => resolve('done'))).type == 'Promise')
	let key = crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt', 'decrypt'])//the platform hands back a promise of a key
	ok(look30Instance(key).type == 'Promise')//forgot await
	ok(look30Instance(await key).type == 'CryptoKey')//there it is

	let d = look30Instance(new Date(15*Time.minute))
	ok(d.type == 'Date' && d.show == '1970-01-01T00:15:00.000Z')
	let map = new Map(); map.set('k', 120)//add one item
	let r = look30Instance(map); ok(r.type == 'Map' && r.n == 1)
	let set = new Set(); set.add('pink')
	r = look30Instance(set); ok(r.type == 'Set' && r.n == 1)

	ok(look30Instance(new WeakMap()).type == 'WeakMap')
	ok(look30Instance(new WeakSet()).type == 'WeakSet')
})
function look40Data(q) {
	let t
	if      (q instanceof ArrayBuffer) t = 'ArrayBuffer'
	else if (q instanceof DataView)    t = 'DataView'
	else if (q instanceof Int8Array)  t = 'Int8Array'
	else if (q instanceof Uint8Array) t = 'Uint8Array'
	else if (q instanceof Int16Array)  t = 'Int16Array'
	else if (q instanceof Uint16Array) t = 'Uint16Array'
	else if (q instanceof Int32Array)  t = 'Int32Array'
	else if (q instanceof Uint32Array) t = 'Uint32Array'
	else if (q instanceof Float32Array) t = 'Float32Array'
	else if (q instanceof Float64Array) t = 'Float64Array'
	else if (q instanceof BigInt64Array)  t = 'BigInt64Array'
	else if (q instanceof BigUint64Array) t = 'BigUint64Array'//not doing Uint8ClampedArray and SharedArrayBuffer
	else t = null//we couldn't identify it here, either

	if (t) return { type: t, n: q.byteLength }//all of these express their size this way
	else return null
}
test(() => {
	let r
	let b = new ArrayBuffer(16)
	r = look40Data(b); ok(r.type == 'ArrayBuffer' && r.n == 16)
	r = look40Data(new DataView(b)); ok(r.type == 'DataView' && r.n == 16)
	r = look40Data(new Int8Array(8)); ok(r.type == 'Int8Array' && r.n == 8)
	r = look40Data(new Int8Array(8)); ok(r.type == 'Int8Array' && r.n == 8)
	r = look40Data(new Uint8Array(8)); ok(r.type == 'Uint8Array' && r.n == 8)
	r = look40Data(new Int16Array(4)); ok(r.type == 'Int16Array' && r.n == 8)
	r = look40Data(new Uint16Array(4)); ok(r.type == 'Uint16Array' && r.n == 8)
	r = look40Data(new Int32Array(4)); ok(r.type == 'Int32Array' && r.n == 16)
	r = look40Data(new Uint32Array(4)); ok(r.type == 'Uint32Array' && r.n == 16)
	r = look40Data(new Float32Array(4)); ok(r.type == 'Float32Array' && r.n == 16)
	r = look40Data(new Float64Array(2)); ok(r.type == 'Float64Array' && r.n == 16)
	r = look40Data(new BigInt64Array(2)); ok(r.type == 'BigInt64Array' && r.n == 16)
	r = look40Data(new BigUint64Array(2)); ok(r.type == 'BigUint64Array' && r.n == 16)
})
function look50Containers(q) {
	if (q instanceof Error)    return {type: 'Error',  container: '⁅⁆'}//square brackets with quills to be like E for error
	else if (Array.isArray(q)) return {type: 'array',  container: '[]', n: q.length}
	else                       return {type: 'object', container: '{}', n: Object.keys(q).length}//treat whatever else we're looking at as just a generic javascript object
}
test(() => {
	let r
	r = look50Containers([1, 2, 3]);    ok(r.type == 'array'  && r.n == 3)
	r = look50Containers({a: 1, b: 2}); ok(r.type == 'object' && r.n == 2)
})

function lookSayString(s) {//s is given text

	//true if s looks like it's a stack trace from an exception e.stack
	let stack = s.includes('Error') && s.includes('\n    ')

	//display the string like "text", choosing single or angle quotes to look good around it
	let quotes
	if      (stack)                                                    quotes = '``'//stack trace,
	else if (s.includes('\t') || s.includes('\r') || s.includes('\n')) quotes = '``'//any tab or line manipulation,
	else if (s.includes(`"`) && s.includes(`'`))                       quotes = '``'//single and double quotes, use ``
	else if (s.includes(`"`))                                          quotes = `''`//only double quotes, use ''
	else                                                               quotes = `""`//most of the time, use ""

	let m//m is modified for display
	if (stack) m = s.split(/[\r\n]+/).filter(line => line.trim() != '').map(line => line.replace(/^ {4}/, '»')).join('\n')//to prepare a stack trace for display, split s into lines, filter out blank lines, replace 4 spaces at the start with a double arrow, and reassemble
	else m = s.replace(/\t/g, '»').replace(/[\r\n]+/g, '¶')//otherwise, show tabs and newlines

	//compose the display text c like "short" or "long... that ends ellipsis instead of closing quote
	let c//c is composed to return
	if (stack)                           c = quotes[0] + m                           + quotes[1]//stack trace
	else if (m.length < lookStringLimit) c = quotes[0] + m                           + quotes[1]//short enough
	else                                 c = quotes[0] + m.slice(0, lookStringLimit) + '…'//too long
	return c
}
function lookSayFunction(f) {
	let s = f.toString()
	let m = s.split('\n').map(line => line.trim()).join(' ¶ ').replace(/\s+/g, ' ').trim()
	let c
	if (m.length < lookFunctionLimit) {
		c = `${m}`
	} else {
		c = `${m.slice(0, lookFunctionLimit)}...`
	}
	return c
}

//                                              _              _       _   
//  _ __   __ _ _ __ ___  ___    __ _ _ __   __| |  _ __  _ __(_)_ __ | |_ 
// | '_ \ / _` | '__/ __|/ _ \  / _` | '_ \ / _` | | '_ \| '__| | '_ \| __|
// | |_) | (_| | |  \__ \  __/ | (_| | | | | (_| | | |_) | |  | | | | | |_ 
// | .__/ \__,_|_|  |___/\___|  \__,_|_| |_|\__,_| | .__/|_|  |_|_| |_|\__|
// |_|                                             |_|                     

/*
ttd april2025 on makePlain, makeObject, makeText
- new first time actually good naming
- added to automatic imports
- if dollar fetch json stringifies a body, and there's an object with a method in there, it blows up
- if there's an error in there, it turns it into the useless {}
- so makePlain is your POJOizer
- rigth now it accomplishes this with a round trip
- instead, it should do a deep copy, ignoring circular references, and methods, and describing and descending into errors
- and obviously, write some frickin' tests, too
- also, to catch code mistakes, these should check the incoming types, string and object, and toss if wrong
*/
export function makePlain(o) { return makeObject(makeText(o)) }//Mojo Jojo and Prof. Hojo reccommend a POJO

//you wanted to name these parse and print, but should avoid a conflict window.print, which shows the print preview dialog box, rockin' the 90s
export const makeObject = JSON.parse//same as JSON.parse(s), but without having to shout JSON all the time
export function makeText(o) {//like JSON.stringify(o), which throws on a BigInt or a circular reference and flattens an Error to an empty object; here those print as numerals, as a marker, and as the error's name, message, and stack
	const seen = new WeakSet()//keep track of objects we've seen so far to note circular references rather than throwing on them
	try {
		return JSON.stringify(o, (k, v) => {//use custom replacer function, letting us look at each key and value in o all the way down

			//instead of throwing, print BigInt values as numerals
			if (typeof v == 'bigint') return v.toString()

			//instead of throwing, identify circular references
			if (v && typeof v == 'object') {
				if (seen.has(v)) return 'CircularReference.'
				seen.add(v)
			}

			//instead of omitting Error objects, print out useful information about them
			if (v instanceof Error) {
				let m = {}//create a modified object with information from the error to give to json stringify instead of the actual error object which it would see nothing inside
				_customErrorKeys.forEach(errorKey => {//look for a set list of error properties, both javascript ones like "stack" and ones toss adds like "tossWatch"
					if (errorKey in v) {
						m[errorKey] = v[errorKey]
					}
				})
				return m//give json stringify our custom object with error information that it can see
			}

			//if we didn't jump in and return a different value, let stringify do its regular thing
			return v
		})
	} catch (e) { return '{"message":"stringify threw"}' }//make text never throws, just reports inability
}
test(() => {
	let e = new Error('Title of test error')
	e.watch = {s: 'sample', n: 7}
	e.when = 1050000000000
	let o = {value: 'normal value', huge: 12345678901234567890n, error: e, nested: {}}
	o.nested.self = o//put in two circular references, one in a regular object, the other in the Error object
	e.cause = o.nested
	let s = makeText(o)
	ok(s.includes('"value":"normal value"'))
	ok(s.includes('"huge":"12345678901234567890"'))
	ok(s.includes('"error":{"name":"Error","message":"Title of test error"'))//name and message are here, even on iphone
	ok(s.includes('"watch":{"s":"sample","n":7},"when":1050000000000'))
	ok(s.includes('"stack":'))//noticed that stack on iphone, only, front-end, does not begin with name and message
	ok(s.includes('"cause":{"self":"CircularReference."}') && s.includes('"nested":"CircularReference."}'))
})
test(() => {
	ok(JSON.stringify() === undefined && makeText() === undefined)//notice it's not the string "undefined"

	ok(makeText(5) == '5')
	ok(makeText('hi') == '"hi"')//adds double quotes
	ok(makeText(['hi', 5]) == '["hi",5]')
	ok(makeText({key1: 'value1', key2: 7}) == '{"key1":"value1","key2":7}')//we'll almost always give stringify an object
})
test(() => { if (true) return//leave false because errors are slow; this is just a demonstration

	//i didn't go to the bike shed, JSON.stringify *drove* me to the bike shed! code to demonstrate those limitations:
	const x = JSON.stringify//compare to brand X

	//demonstration 1: not showing errors
	let o = {
		s: 'hi',
		n: 7,
		e: new Error('message')
	}
	ok(x(o) == '{"s":"hi","n":7,"e":{}}')//useless empty object which datadog will even omit!
	log(makeText(o))//see the error details

	//demonstration 2: throwing on BigInt
	try {
		let o2 = {
			big2: BigInt(5)
		}
		log(makeText(o2))//just says it threw, importantly without actually throwing
		x(o2)//throws
		ok(false)//won't get here
	} catch (e) {
		log(look(e))//the message is "Do not know how to serialize a BigInt"
	}

	// demonstration 3: throwing on a circular reference
	try {
		let o3 = {}
		o3.circular3 = o3
		log(makeText(o3))//here also, just says stringify threw, importantly without actually throwing
		x(o3)
		ok(false)
	} catch (e) {
		log(look(e))//cool message like "Converting circular structure to JSON ... property 'circular3' closes the circle"
	}

	//and now for why we're here, seeing errors
	function includesAll(s, a) { a.forEach(tag => ok(s.includes(tag))) }
	try {
		let o = {}
		o.notHere.andBeyond
	} catch (e) {
		let d = {}//also wrap the caught error into a larger object d, and stringify that
		d.note1 = 'note one'
		d.note2 = 17
		d.caughtError = e//pin the caught error within our big picture object

		let s = makeText(d)
		includesAll(s, ['note one', '17', 'TypeError', 'andBeyond'])
		log(look(s))
	}

	//make sure it works with toss()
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

	//third demonstration, an error pinned to an error the way javascript does it
	let examine
	try {
		let d3 = neverDefined3//will throw ReferenceError
	} catch (e3) {
		try {
			let a = new Array(-1)
		} catch (e4) {
			ok(!e4.cause)//we don't do this, but javascript could attach one error to another using the property named "cause"
			e4.cause = e3//confirmed we're not overwriting anything, pin it ourselves
			examine = e4
		}
	}
	const mustHave = ['RangeError', 'Invalid array length', 'ReferenceError', 'neverDefined3 is not defined']
	let s1 = look(examine)//first, look with your look(), pride of the bike shed, verbose, complete, custom, but not reversible
	log(s1)
	includesAll(s1, mustHave)
	let s2 = makeText(examine)//next, with your wrapped stringify()
	log(s2)
	includesAll(s1, mustHave)
})

//makePlain above forces a value into plain form, changing whatever it must; these ask instead, and refuse rather than convert
export function checkPlain(o) { if (!isPlain(o)) toss('type', {o}); return o }
export function isPlain(o) {//true if o is a plain object of plain data--the shape that stores in a json cell, prints, parses, and hashes without anything changing on the way
	if (typeof o != 'object' || o === null || Array.isArray(o)) return false//the top is always an object, never an array, null, or text someone already stringified
	if (!_plainValue(o, new WeakSet())) return false//and everything inside is plain data that a trip through print and parse can't change
	let text = makeText(o)
	return text == makeText(makeObject(text))//round-trip certainty: print, parse, and print again lands on identical text, so a hash of the text we write is a hash this value can always reproduce
}
function _plainValue(v, seen) {//is v plain data that survives stringification unchanged? the walk refuses what makeText would quietly convert, rather than letting the conversion pass
	if (v === null) return true
	let t = typeof v
	if (t == 'string' || t == 'boolean') return true
	if (t == 'number') return Number.isFinite(v)//NaN and Infinity have no json form and would print as null, a silent type change, so they're refused; any finite number prints and parses back to exactly the value held, including a whole number past 2^53 that javascript rounded when it first read it--whether a number is usable as an exact integer is isInt's question, asked where code reads it
	if (t == 'object') {
		if (seen.has(v)) return false//a circular reference would print as a marker, not data
		seen.add(v)
		if (Array.isArray(v)) return v.every(e => e !== undefined && _plainValue(e, seen))//an undefined element would print as null
		if (Object.getPrototypeOf(v) != Object.prototype) return false//a Date, Error, Map, or class instance isn't plain data, even when print would quietly turn it into some
		return Object.values(v).every(e => e === undefined || _plainValue(e, seen))//an undefined property is dropped by print, which correctly means absent
	}
	return false//bigint, function, symbol, and undefined itself have no honest json form
}
//postgres sorts jsonb keys its own way, by length and then bytes, where we sort plainly in javascript's string order; the two never have to match, because neither side compares its text against the other's--a value crosses that boundary as data, and is sorted again by whichever side is about to hash it
function sortObjectToText(o) { return makeText(_sortedCopy(o)) }//print o with its keys in sorted order, so the same data always prints the same however it was assembled; o itself is never touched, as the sorting happens in a copy made here and dropped with the call
function _sortedCopy(v) {//build a new value with every object's keys in order, leaving the caller's untouched; arrays copy in place order, which is data rather than assembly
	if (Array.isArray(v)) return v.map(_sortedCopy)
	if (v && typeof v == 'object') {
		let sorted = {}
		for (let k of Object.keys(v).sort()) sorted[k] = _sortedCopy(v[k])
		return sorted
	}
	return v
}
test(() => {
	ok(sortObjectToText({b: 2, a: 1}) == sortObjectToText({a: 1, b: 2}))//the same data built in either order prints the same
	ok(sortObjectToText({b: 2, a: 1}) == '{"a":1,"b":2}')
	ok(sortObjectToText({o: {z: 1, y: 2}}) == '{"o":{"y":2,"z":1}}')//sorted at every level, not just the top
	ok(sortObjectToText({list: [{b: 1, a: 2}, 'x']}) == '{"list":[{"a":2,"b":1},"x"]}')//objects inside arrays sort too, while the array's own order is data
	ok(sortObjectToText({a: 1}) == makeText({a: 1}))//with one key, or keys already in order, it's the plain text
})
test(() => {//what a plain object holds: strings, finite numbers, booleans, null, arrays, and more plain objects
	ok(isPlain({}))//the blank
	ok(isPlain({provider: 'Discord.', identifier: 'abc123'}))//the common shape: a flat bag of named strings
	ok(isPlain({country: 'US', city: 'Akron', ok: true, ratio: 1.5, n: -7, missing: null}))//every plain kind of value
	ok(isPlain({nested: {list: [1, 'two', {three: 3}]}}))//nesting and arrays ride inside
	ok(isPlain({absent: undefined}))//an undefined property is dropped by print, the same meaning as leaving the key out
	ok(isPlain({n: 9007199254740992}))//a whole number past 2^53, like an identifier a third party sent as a number, which javascript rounded when it read it; it stores exactly as held, and isInt refuses it at the moment code reads a number to use it as an integer
})
test(() => {//what it refuses: everything a trip through stringification would quietly change
	ok(!isPlain())//nothing isn't an object
	ok(!isPlain(null))//neither is null; the blank is {}
	ok(!isPlain([1, 2, 3]))//an array can't be the whole thing; it can ride inside one
	ok(!isPlain('{"a":1}'))//pre-stringified text isn't an object; pass the object
	ok(!isPlain({n: NaN}))//would print as null
	ok(!isPlain({n: Infinity}))//so would this
	ok(!isPlain({n: 9n}))//bigint would print as a string, a silent type change
	ok(!isPlain({when: new Date()}))//a Date would print as a string; store a tick or a text form deliberately instead
	ok(!isPlain({list: [1, undefined, 3]}))//an undefined element would print as null
	let circular = {}; circular.self = circular
	ok(!isPlain(circular))//would print as a marker, not data
})










//ttd february2025, get rid of these, just have print

























//              _   _ _            
//   ___  _   _| |_| (_)_ __   ___ 
//  / _ \| | | | __| | | '_ \ / _ \
// | (_) | |_| | |_| | | | | |  __/
//  \___/ \__,_|\__|_|_|_| |_|\___|
//                                 
/*ttd april, the original draft:
// rules for designing your outline
// tag names can only be numbers and lowercase letters, as short as possible
// blank ok, duplicate tag names ok
// order can't matter
// tag names can't contain data, or be generated from data, that's what values are for
// values can't contain outline data, that's what contents are for
// numbers are text numerals in values, no numbers in bits
// values shouldn't have compression or encoding that requires more transformation, data in its most raw form
// values shouldn't have structure that requires more parsing, data in its most granular form
// no version numbers, the outline grows without breaking compatibility
// no vendor codes, the outline is a single unified common area
// an outline should be short, 8k or less when turned into data

// Make an outline to express a short well structured message of binary data that will be effortless to extend in the future
*/











//                                          _                   
//  ___  __ _ _   _   _ __  _   _ _ __ ___ | |__   ___ _ __ ___ 
// / __|/ _` | | | | | '_ \| | | | '_ ` _ \| '_ \ / _ \ '__/ __|
// \__ \ (_| | |_| | | | | | |_| | | | | | | |_) |  __/ |  \__ \
// |___/\__,_|\__, | |_| |_|\__,_|_| |_| |_|_.__/ \___|_|  |___/
//            |___/                                             

//use to say "5 things" like `${n} thing${sayPlural(n)}`
export function sayPlural(i) {
	return i == 1 ? '' : 's'
}
test(() => {
	ok(sayPlural(0) == 's')//like "0 carrots"
	ok(sayPlural(1) == '') //like "1 carrot"
	ok(sayPlural(2) == 's')//like "2 carrots"
})

//say a huge integer like "802 billion"
const _magnitudes = ['', ' thousand', ' million', ' billion', ' trillion', ' quadrillion', ' quintillion', ' sextillion', ' septillion', ' octillion', ' nonillion', ' decillion']
export function sayHugeInteger(i) {
	let b = big(i)
	let u = 0
	while (b >= 1000n && u < _magnitudes.length - 1) {
		b /= 1000n
		u++
	}
	return `${commas(b)}${_magnitudes[u]} year${sayPlural(i)}`
}

// Describe big sizes and counts in four digits or less
export function sayNumber4(n) { return _number4(n, 1000, ['',       ' K',  ' M',  ' B',  ' T',  ' P',  ' E',  ' Z',  ' Y'])  }
function _number4(n, power, units) {
	let u = 0 // Start on the first unit
	let d = 1 // Which has a value of 1 each
	while (u < units.length) { // Loop to larger units until we can say n in four digits or less

		let w = Math.floor(n / d) // Find out how many of the current unit we have
		if (w <= 9999) return w + units[u] // Four digits or less, use this unit

		u++ // Move to the next larger unit
		d *= power
	}
	return n+'' // We ran out of units
}


















//   __                                                      _                     
//  / _|_   _ ________   ___ ___  _ __ ___  _ __   __ _ _ __(_)___  ___  _ __  ___ 
// | |_| | | |_  /_  /  / __/ _ \| '_ ` _ \| '_ \ / _` | '__| / __|/ _ \| '_ \/ __|
// |  _| |_| |/ / / /  | (_| (_) | | | | | | |_) | (_| | |  | \__ \ (_) | | | \__ \
// |_|  \__,_/___/___|  \___\___/|_| |_| |_| .__/ \__,_|_|  |_|___/\___/|_| |_|___/
//                                         |_|                                     

/*
Goo-idz!
https://www.npmjs.com/package/nanoid
https://github.com/ai/nanoid
https://zelark.github.io/nano-id-cc/ collision calculator
*/
noop(async () => { const {nanoid} = await (await import('./level1.js')).fuzzDynamicImport()
	//here's what your Tag() function looked like before you extracted the implementation from nanoid to move it down to level0
	function nanoidTag() {
		const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'//removed -_ for double-clickability, reducing 149 to 107 billion years, according to https://zelark.github.io/nano-id-cc/
		return nanoid.customAlphabet(alphabet, tag_length)()//tag length 21, long enough to be unique, short enough to be reasonable, and nanoid's default length
	}
	for (let i = 0; i < 20; i++) log(`${nanoidTag()} from nanoid and ${Tag()} from Tag()`)//sanity check that they look the same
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
async function cycle4648(size) { const {otpauth} = await (await import('./level1.js')).fuzzDynamicImport()
	let d0 = Data({random: size})
	let s1 = d0.base32()//we've written our own implementation of base32 encoding into Data
	let s2 = otpauth.Secret.fromHex(d0.base16()).base32//confirm it matches the behavior in the popular otpauth module
	ok(s1 == s2)
	let d1 = Data({base32: s1})
	let d2 = Data({array: otpauth.Secret.fromBase32(s2).bytes})
	ok(d1.base16() == d2.base16())
}
noop(async () => {
	async function f1() { let size = hash_size;              await cycle4648(size) }//a sha256 hash value is 32 bytes (256 bits) 52 base32 characters
	async function f2() { let size = 20;                     await cycle4648(size) }//a standard TOTP secret is 20 bytes (160 bits) 32 base32 characters
	async function f3() { let size = randomBetween(1, 8);    await cycle4648(size) }//short
	async function f4() { let size = randomBetween(1, 1024); await cycle4648(size) }//longer

	let cycles1 = await testCycle(1*Time.second, f1)
	let cycles2 = await testCycle(1*Time.second, f2)
	let cycles3 = await testCycle(1*Time.second, f3)
	let cycles4 = await testCycle(1*Time.second, f4)
	log(look({cycles1, cycles2, cycles3, cycles4}))
})
async function testCycle(m, f) {
	let n = Now()
	let cycles = 0
	while (Now() < n + m) { cycles++; await f() }
	return cycles
}

/*
RFC6238: time-based one-time password
*/
async function cycle6238() { const {otpauth} = await (await import('./level1.js')).fuzzDynamicImport()
	let d = Data({random: 20})//random shared secret for a totp enrollment
	let t = randomBetween(0, 100*Time.year)//random timestamp between 1970 and 2070

	let code = (new otpauth.TOTP({secret: otpauth.Secret.fromBase32(d.base32()), algorithm: 'SHA1', digits: 6, period: 30})).generate({timestamp: t})//npm otpauth module generates the code
	ok(await totpValidate({secret: d, code, now: t}))//our implementation validates it
}
noop(async () => {
	const seconds = 4
	let cycles = await testCycle(seconds*Time.second, cycle6238)
	log(`In ${seconds} seconds, matched 📲 ${commas(cycles)} RFC 6238 TOTP codes with random secrets and times confirming npm's otpauth == our single screen browser crypto implementation, FTW`)
})















//turn on: try out on the command line with real files $ yarn test ~/Downloads/big.mov
noop(async () => {
	const node = await (await import('./level1.js')).nodeDynamicImport()
	let name = process.argv[2]
	let size = node.fs.statSync(name).size
	let stream = node.stream.Readable.toWeb(node.fs.createReadStream(name))//convert from Node-style stream to isomorphic WHATWG stream
	log(`Hashing "${name}" (${commas(size)} bytes)...`)
	let hash = await hashStream({
		stream,
		size,
		onProgress: (hash) => {
			let percent = Math.floor((hash.hashedSize / hash.totalSize)*100)
			process.stdout.write(`\r${percent}%... `)
		}
	})
	log('', deindent`
		${hash.pieceHash.base32()} piece hash
		${hash.tipHash.base32()} tip hash
		Summed ${saySize4(size)} in ${commas(hash.duration)}ms (${commas(Math.round(hash.totalSize / hash.duration))} bytes/ms)
	`)//seeing ~950k+ on your Mac
})










































