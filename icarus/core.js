
import {//from ergo
tag_length, Tag, isTag,
isHash, passwordBits, symmetricMakeKey, encryptData,
decryptData, curveMakeSigningKeys, curveMakeAgreementKeys,
checkInt0, checkNumerals, checkText, isText,
Bin, Data, hashText, passwordHash,
deindent, saySize4, hashStream,
} from '@zootella/ergo'
import {//from level0
noop, test, ok,
Now, sayStamp,
toss, log, commas,
_customErrorKeys,
} from './level0.js'

//simple ergonimic cipherpunk primitives widely useful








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
export function okSizeStartEnd(size, start, end) {
	return (
		(size > 0) &&//we don't allow empty arrays or buffers
		(start >= 0) &&//start zero bytes in or more
		(start < size) &&//but not so far as to not be able to clip out at least the last byte
		(end > start) &&//start to end must clip out at least one byte
		(end <= size)//end can reach the end of the size, but cannot go beyond that
	)
}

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
//hash method with await is somewhat clumsy, ttd november2025

//                                            _ 
//  _ __   __ _ ___ _____      _____  _ __ __| |
// | '_ \ / _` / __/ __\ \ /\ / / _ \| '__/ _` |
// | |_) | (_| \__ \__ \\ V  V / (_) | | | (_| |
// | .__/ \__,_|___/___/ \_/\_/ \___/|_|  \__,_|
// |_|                                          

export function passwordStrength(s) {//simple password strength meter, saying in a word what passwordBits counts
	let bits = passwordBits(s)
	if (bits < 50) return 'Weak'
	if (bits < 65) return 'Fair'
	if (bits < 80) return 'Strong'
	return 'Very Strong'//note we correctly rate a long simple password like https://www.eff.org/dice unlike everyone else
}
export function liveBox(s) {//move to another level by moving this, as well as the export in index.js
	//return passwordStrength(s)
}

const password_salt_size = 16//PBKDF2 uses 16 bytes of salt
const password_hash_size = 32//and produces 32 byte values (same as hash_size) because the derived key is AES-256
const password_laps = 3//run three laps of the speed test to discount a slow warmup
const password_duration_target = 500//take half a second on the user's computer to secure their password
export const password_iterations_per_cycle = 100_000//for convenience, we'll count iterations in units of 100k each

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
		let passwordText = Tag()//random example password cleartext

		let t = performance.now()
		await passwordHash({passwordText, iterations: password_iterations_per_cycle, saltData})//one cycle, timed the way a real hashing runs
		let duration = performance.now() - t
		return duration
	}
}

//                                     _        _      
//  ___ _   _ _ __ ___  _ __ ___   ___| |_ _ __(_) ___ 
// / __| | | | '_ ` _ \| '_ ` _ \ / _ \ __| '__| |/ __|
// \__ \ |_| | | | | | | | | | | |  __/ |_| |  | | (__ 
// |___/\__, |_| |_| |_|_| |_| |_|\___|\__|_|  |_|\___|
//      |___/                                          

//🔧 tool: make new symmetric keys
noop(async () => {//here's how you make new keys to store one in .env and cloudflare secrets
	let s = ''
	for (let i = 0; i < 100; i++) s += '\n'+(await symmetricMakeKey()).base62()
	log(s)
})

//even more convenient with key storage, methods, type conversion, and stringification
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
//🔧 demonstration: time rsa making keys, encrypting, and decrypting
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
//🔧 tool: make new curve keypairs, for signing and for key agreement
noop(async () => {//use to make new keypairs
	let s = await curveMakeSigningKeys()
	let a = await curveMakeAgreementKeys()
	log(look({
		'ECDSA P-256 keypair for signing':      {publicKey62: s.publicKey.base62(), privateKey62: s.privateKey.base62()},
		'ECDH P-256 keypair for key agreement': {publicKey62: a.publicKey.base62(), privateKey62: a.privateKey.base62()},
	}))
})


/*
RSA vs Elliptic Curve: Choosing between the two approaches to send a private message.

RSA was published in 1977 by Ron Rivest, Adi Shamir, and Leonard Adleman, deriving its security from the difficulty of factoring large numbers. Elliptic Curve Cryptography (ECC) was independently proposed by Neal Koblitz and Victor Miller in 1985, using the discrete logarithm problem on elliptic curves to achieve equivalent security with dramatically smaller keys. Both are available in the Web Crypto API (crypto.subtle), both are secure, and both work in browsers, Node, and Workers.

The key difference is setup: RSA lets Alice send Bob a private message knowing only Bob's public key -- Alice needs no keypair of her own. She encrypts with Bob's public key, Bob decrypts with his private key, and that's it. Alice is cryptographically anonymous in the exchange. But this means Bob has no proof who sent the message -- anyone who knows his public key could have encrypted it. To add authentication, Alice would also need a separate signing keypair (ECDSA, the Elliptic Curve Digital Signature Algorithm).

With the Elliptic Curve approach using ECDH (Elliptic Curve Diffie-Hellman key agreement), both Alice and Bob need keypairs. They each derive the same shared secret from their own private key and the other's public key, then use that shared secret with AES to encrypt and decrypt. Authentication is implicit -- only Alice and Bob's specific keys could produce that shared secret. For non-repudiation (proving to a third party that Alice sent it), she also signs with ECDSA.

So RSA is simpler when you just want to drop a message in someone's mailbox -- the sender doesn't need to be set up. In practice though, most systems already have users with keypairs, so this advantage rarely applies. Once both parties have keys, the Elliptic Curve approach is preferred: P-256 keys are 150-224 bytes vs RSA-2048's ~427 byte public and ~1,669 byte private key, the security levels are matched across signing and agreement (both P-256, ~128 bits vs RSA-2048's ~112 bits), and the curve suite reuses a single set of primitives.

Both are demonstrated side by side in this file's tests, sending the same message from Alice to Bob.
*/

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
export function _toBig(n) {
	return typeof n == 'bigint' ? n : BigInt(n)
}
function _toInt(b) {
	if (b < Number.MIN_SAFE_INTEGER || b > Number.MAX_SAFE_INTEGER) toss('bounds', {b})//unlike * and /, < and > work fine between b which is BigInt, and the max and min which are type number
	return Number(b)
}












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

function integerIsInSafeRange(i) {
	return i >= Number.MIN_SAFE_INTEGER && i <= Number.MAX_SAFE_INTEGER
}
export function textLooksLikeInteger(s) {
	return s === '0' || /^-?[1-9]\d*$/.test(s)
}



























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

//ttd november2025, ok now at last you've got deindent finished in the bike shed, you could look around to see where you can use it to improve code readability

















//                  _       __ _                _ 
//  _   _ _ __   __| | ___ / _(_)_ __   ___  __| |
// | | | | '_ \ / _` |/ _ \ |_| | '_ \ / _ \/ _` |
// | |_| | | | | (_| |  __/  _| | | | |  __/ (_| |
//  \__,_|_| |_|\__,_|\___|_| |_|_| |_|\___|\__,_|
//                                                

//use always with typeof, like "defined(typeof x)"
export function defined(t) { return t != 'undefined' }//use like if (defined(typeof x))

//it's important to always remember to use if (given(p)) not if (p) when detecting if you got passed a named dereferenced parameter!
export function given(r) { return r !== undefined }




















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
export function squareSafe1(c) {
	if (!squareSet1) squareSet1 = new Set(squareAlphabet1)
	return squareSet1.has(c)//very fast lookup
}
export function squareSafe2(s) {
	if (typeof s != 'string') toss('data', {s})//instead of checkText, which doesn't allow blank
	if (!squareSet2) squareSet2 = new Set(squareAlphabet2)
	for (let i = 0; i < s.length; i++) {//olde fashioned loop is faster because no es6 iterator
		if (!squareSet2.has(s[i])) toss('data', {s, i})
	}
}

//coding all this, you found out that s.length and s[i] don't work on all text!
//instead, use arrays below for length, and loop as above with "for (let c of s) {..."
export function correctLength(s) {
	return Array.from(s).length
}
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

export function lookKeys(o, options) {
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

function lookForType(q) {
	let r     = look10Null(q)
	if (!r) r = look20Primitive(q)
	if (!r) r = look30Instance(q)
	if (!r) r = look40Data(q)
	if (!r) r = look50Containers(q)//if q survives this gauntlet, we treat it as an object
	return r//so at this point, r will always be set
}
export function look10Null(q) {
	if (q === null) return { type: 'null' }//triple equals for type and value
	else return null//these functions return null so the next one continues the search
}
export function look20Primitive(q) {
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
export function look30Instance(q) {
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
export function look40Data(q) {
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
export function look50Containers(q) {
	if (q instanceof Error)    return {type: 'Error',  container: '⁅⁆'}//square brackets with quills to be like E for error
	else if (Array.isArray(q)) return {type: 'array',  container: '[]', n: q.length}
	else                       return {type: 'object', container: '{}', n: Object.keys(q).length}//treat whatever else we're looking at as just a generic javascript object
}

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
export function sortObjectToText(o) { return makeText(_sortedCopy(o)) }//print o with its keys in sorted order, so the same data always prints the same however it was assembled; o itself is never touched, as the sorting happens in a copy made here and dropped with the call
function _sortedCopy(v) {//build a new value with every object's keys in order, leaving the caller's untouched; arrays copy in place order, which is data rather than assembly
	if (Array.isArray(v)) return v.map(_sortedCopy)
	if (v && typeof v == 'object') {
		let sorted = {}
		for (let k of Object.keys(v).sort()) sorted[k] = _sortedCopy(v[k])
		return sorted
	}
	return v
}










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
//🔧 demonstration: tags from nanoid beside tags from Tag
noop(async () => { const {nanoid} = await (await import('./level1.js')).fuzzDynamicImport()
	//here's what your Tag() function looked like before you extracted the implementation from nanoid to move it down to level0
	function nanoidTag() {
		const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'//removed -_ for double-clickability, reducing 149 to 107 billion years, according to https://zelark.github.io/nano-id-cc/
		return nanoid.customAlphabet(alphabet, tag_length)()//tag length 21, long enough to be unique, short enough to be reasonable, and nanoid's default length
	}
	for (let i = 0; i < 20; i++) log(`${nanoidTag()} from nanoid and ${Tag()} from Tag()`)//sanity check that they look the same
})

















//🔧 tool: hash a file on disk, named on the command line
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










































