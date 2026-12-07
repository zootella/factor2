
import {//from ergo
Time, textToTick, Tag, checkTag, isTag, checkHash,
encryptData, decryptData, checkString, checkInt, checkInt0, checkInt1,
isInt1, cutAfterLast, Data, randomBetween, checkSameText, sameText,
hashText, deindent, checkText, isText,
sayTick,
} from '@zootella/ergo'
import {//from wrapper
wrapper,
} from './wrapper.js'
import {//from core
say, look, defined,
encryptSymmetric,
makePlain, makeObject, makeText, isPlain, checkPlain,
safefill,
} from './core.js'
import {//from level0
Now, sayStamp, isExpired,
log, logTo, noop, test, ok, toss,
toStringOrBlank,
parseKeyFile, parseKeyBlock, lookupKey, listAllKeyValues,
sameIgnoringCase, sameIgnoringTrailingSlash,
runTests,
commas,
enterSimulationMode, isInSimulationMode, ageNow,
} from './level0.js'
import {//from level1
Limit, check, checkAction, checkActions,
asyncHooksDynamicImport,
} from './level1.js'

import {
getQuery as h3v1_getQuery,//parse query string from URL like /api/search?name=bob&count=5 → {name: 'bob', count: '5'}
readBody as h3v1_readBody,//parse POST body as JSON
} from 'h3'//h3 is a javascript HTTP server from the unjs.io team which Nitro uses; in a year or so we may need to update to v2
import {ofetch} from 'ofetch'//Nuxt's $fetch calls ofetch; imported here so a lambda can call it
import {createClient} from '@supabase/supabase-js'



























//                  _                                      _   
//   ___ _ ____   _(_)_ __ ___  _ __  _ __ ___   ___ _ __ | |_ 
//  / _ \ '_ \ \ / / | '__/ _ \| '_ \| '_ ` _ \ / _ \ '_ \| __|
// |  __/ | | \ V /| | | | (_) | | | | | | | | |  __/ | | | |_ 
//  \___|_| |_|\_/ |_|_|  \___/|_| |_|_| |_| |_|\___|_| |_|\__|
//                                                             

//is this code deployed to the Internet, or are we running locally? important things use this so it's hard-coded into wrapper
export function isLocal() { return !wrapper.cloud }
export function isCloud() { return  wrapper.cloud }

//generate some text that answers when, what, where, which, or make your own from the detected, wrapped, and generated parts of that
export function Sticker() { return stickerParts().all }//like "LocalVite.2025jun25.EBH2D52.Wed04:28p30.414s.9GkRWuj1CU2ButpEh0lly"
export function stickerParts() {
	let sticker = {}

	//from wrapper
	sticker.sealed     = textToTick(wrapper.tick) //1750962934957, when the shrinkwrap was sealed
	sticker.sealedText = sayTick(sticker.sealed, 'YYYYmmmDD')  //"2025jun26", the UTC day that tick happened in
	sticker.hash       = wrapper.hash             //"PKM3EYYNZLNJHSQLOI67R6BLEY77EUNDDLQV2MX6PJ3RLX2BS5GQ" ‹52›
	sticker.hashText   = wrapper.label            //"Word12" short human-readable form of the wrapper hash, computed by seal

	//about this Sticker we're making right now
	sticker.tag     = Tag()                //"9GkRWuj1CU2ButpEh0lly" a Sticker includes a new unique tag which may be useful
	sticker.now     = Now()                //1751041319370 and a tick right now to go along with it
	sticker.nowText = sayStamp(sticker.now) //"Fri10:21a59.370s"

	//from environment detection
	let e = senseEnvironment()
	sticker.found = e.found //"Achr.Asaf.Docu.Loca.Self.Stor.Wind" tags we sensed
	sticker.where = e.where //"LocalVite" from those, where we think this is we're running

	//"LocalVite.2025jun26.Word12.Fri10:21a59.370s.9GkRWuj1CU2ButpEh0lly", or assemble the parts above how you want
	sticker.all = [sticker.where, sticker.sealedText, sticker.hashText, sticker.nowText, sticker.tag].join('.')
	return sticker
}

//deep in a library function, where are we running? use fuzzy logic chaos theory and other 90s buzzwords to figure it out
const _senseEnvironmentVersion = 4//if you change how this works at all, increment!
const _senseEnvironment = `
Aclo Clie Docu Doma Loca Eigh Fetc Glob Lamb Node Proc Regi Requ Scri Self Serv Stor Wind Zulu >Determining
                         Eigh      Glob      Node Proc                                         >LocalNode
          Docu      Loca                                              Self      Stor Wind      >LocalVite
                         Eigh      Glob      Node Proc Regi                                    >LocalLambda
                         Eigh      Glob Lamb Node Proc Regi                               Zulu >CloudLambda
                         Eigh Fetc Glob      Node Proc                                         >LocalNuxtServer
Aclo                               Glob      Node Proc      Requ      Self                Zulu >CloudNuxtServer
                         Eigh      Glob      Node Proc      Requ           Serv                >LocalPageServer
                                   Glob      Node Proc      Requ      Self Serv           Zulu >CloudPageServer
     Clie Docu      Loca           Glob           Proc                Self      Stor Wind      >LocalPageClient
          Docu Doma                Glob                               Self      Stor Wind      >CloudPageClient
`
//note that LocalNuxtServer has Serv before a hot reload; Fetc lets us distinguish it from LocalNode
function senseEnvironment() {
	function type(t) { return t != 'undefined' }
	function text(o) { return typeof o == 'string' && o != '' }
	let a = []
	if ((new Date()).getTimezoneOffset() === 0)  a.push('Zulu')//deployed environments are in utc
	if (type(typeof process)) {                  a.push('Proc')//has process object iself
		if (text(process?.versions?.v8))           a.push('Eigh')//v8 version
		if (text(process?.versions?.node))         a.push('Node')//node version
		if (text(process?.env?.AWS_EXECUTION_ENV)) a.push('Lamb')//amazon
		if (text(process?.env?.AWS_REGION))        a.push('Regi')
	}
	if (import.meta.client) a.push('Clie')//nuxt client
	if (import.meta.server) a.push('Serv')//nuxt server
	if (type(typeof navigator) && text(navigator?.userAgent)) {//start tags from the user agent with A
		if (navigator.userAgent.includes('Android'))    a.push('Aand')
		if (navigator.userAgent.includes('iOS'))        a.push('Aios')
		if (navigator.userAgent.includes('iPhone'))     a.push('Aiph')
		if (navigator.userAgent.includes('iPad'))       a.push('Aipa')
		if (navigator.userAgent.includes('Windows'))    a.push('Awin')
		if (navigator.userAgent.includes('macOS'))      a.push('Amac')
		if (navigator.userAgent.includes('Chrome'))     a.push('Achr')
		if (navigator.userAgent.includes('Safari'))     a.push('Asaf')
		if (navigator.userAgent.includes('Firefox'))    a.push('Afir')
		if (navigator.userAgent.includes('Edge'))       a.push('Aedg')
		if (navigator.userAgent.includes('Cloudflare')) a.push('Aclo')
	}
	if (type(typeof location) && text(location?.hostname)) {
		if (location.hostname.includes('localhost')) a.push('Loca')
		if (location.hostname.includes('.'))         a.push('Doma')//dot indicates deployed domain name
	}
	if (type(typeof global))        a.push('Glob')
	if (type(typeof require))       a.push('Requ')
	if (type(typeof window))        a.push('Wind')
	if (type(typeof document))      a.push('Docu')
	if (type(typeof self))          a.push('Self')
	if (type(typeof localStorage))  a.push('Stor')
	if (type(typeof importScripts)) a.push('Scri')
	if (type(typeof $fetch))        a.push('Fetc')//nuxt defines $fetch even in library files
	a = a.sort()//alphebetize the list
	let s = a.join('.')

	let patterns = {}
	let lines = _senseEnvironment.trim().split('\n')
	lines.forEach(line => {
		let [tags, title] = line.split('>')
		tags = tags.replace(/\s+/g, ' ').trim()
		patterns[title] = tags
	})
	let determining = patterns.Determining.split(' '); delete patterns.Determining
	let scores = {}
	Object.keys(patterns).forEach(k => { let title = k; let tags = patterns[k]
		scores[title] = 0
		determining.forEach(d => {//check each determining tag, awarding a point if its presence in pattern and candidate s match
			if (tags.includes(d) == s.includes(d)) scores[title] = scores[title]+1
		})
	})
	let winningScore = 0; let winningTitle = ''
	for (const [k, v] of Object.entries(scores)) {
		if (v > winningScore) { winningScore = v; winningTitle = k }
	}
	return {version: _senseEnvironmentVersion, found: s, where: winningTitle}
}
/*
ttd november2024, more of these you're hearing about later
and after all that, you find out (but have not yet confirmed) that you can look for
process.env.NUXT_ENV to be set, and process.env.NODE_ENV to 'development' or 'production'
*/













//the challenge this little drawing keeps: build the whole application without filling one retro floppy disk 💾
//codeSize is the bytes of code and configuration a reader is acutely responsible for--the seal counts it, leaving out what's hashed as identity but isn't reader weight, like lockfiles, markdown, generated reports, and the grid suite
//the point isn't to save every word or keystroke; it's to keep one steady eye on bloat, which has killed many, many software projects--a number glanced at on every seal is a number that never quietly gets away from you

const floppy_capacity = 1_474_560//1.44 MB capacity of a 3.5" floppy disk
const floppy_width = 16
export function sayFloppy(wrapper) {
	let tick = textToTick(wrapper.tick)
	let date = sayTick(tick, 'YYYYmmmDD')//like "2024sep09", in UTC
	let year = date.slice(0, 4)
	let label = wrapper.label
	let full = Math.floor(wrapper.codeSize*100/floppy_capacity)

	let line1 = `${wrapper.name} @${label}`.padEnd(floppy_width)
	let line2 = `${date}`.padEnd(floppy_width, '_')
	let line3 = `${wrapper.codeFiles}_files`.padEnd(floppy_width, '_')
	let line4 = `${commas(wrapper.codeSize)}_chars`.padEnd(floppy_width, '_')
	let line5 = `${full}%_full`.padEnd(floppy_width, '_')
	return {
		disk: '\n ' + deindent`
			 ____________________
			| |${line1        }| |
			|.|________________|H|
			| |${line2        }| |
			| |${line3        }| |
			| |${line4        }| |
			| |${line5        }| |
			| |________________| |
			|                    |
			|    ____________    |
			|   |   |  _     |   |
			|   |   | | |    |   |
			|   |   | |_|    | V |
			|___|___|________|___|
			`,//ASCII art
		label, year, full,//facts used to make it
	}
}







//ttd june2025
export async function runTestsSticker() {
	let results = await runTests()
	let sticker = stickerParts()
	if (results.success) {
		results.summary = `${sticker.hashText} ${sticker.where} ${results.duration}ms ✅ ${results.passes} assertions in ${results.tests} tests on ${sayStamp(results.time)}`
	} else {
		results.summary = `${sticker.hashText} ${sticker.where} ❌ ${results.message}`
	}
	return results
}




















//  _                  
// | | _____ _   _ ___ 
// | |/ / _ \ | | / __|
// |   <  __/ |_| \__ \
// |_|\_\___|\__, |___/
//           |___/     

export function Key(search) {
	loadKeys()

	checkText(search)
	let value = lookupKey(_keys, search)
	if (!isText(value)) toss('key not found')//every key lookup must succeed
	return value
}
let _keys = [], _redactions = [], _alreadyLoaded, _alreadyDecrypted//only decrypt once, on door open; only load public once, on first search with Key()

function loadKeys() {
	if (_alreadyLoaded) return; _alreadyLoaded = true

	let block = Data({base62: cutAfterLast(wrapper.publicKeys, '_').replaceAll(' ', '')}).text()
	_keys.push(...parseKeyBlock(block))
}

export async function decryptKeys(sender, sources) {
	if (_alreadyDecrypted) return; _alreadyDecrypted = true

	if (false) {//switch on to see where we're finding the key across local|cloud × lambda|nuxt
		let s = `Key found by ${isLocal() ? 'local' : 'cloud'} ${sender} 🔑`
		let places = []
		for (let source of sources) {
			let v = source.environment?.ACCESS_K10_SECRET
			if (v) s += ' ' + source.note
		}
		log(s)//using log because dog needs a key to work; you'll have to hunt in the individual cloudflare and amazon dashboards
	}

	let key
	for (let source of sources) {
		let v = source.environment?.ACCESS_K10_SECRET
		if (v) key = v//save a found value as the key; it's fine that multiple hits overwrite
	}
	if (!key) toss(`key not found by ${sender} in ${sources.length} sources`)

	let block = (await decryptData(
		Data({base62: cutAfterLast(key,                '_').replaceAll(' ', '')}),
		Data({base62: cutAfterLast(wrapper.secretKeys, '_').replaceAll(' ', '')})
	)).text()
	let list = parseKeyBlock(block)
	_keys.push(...list)
	_redactions = [key, ...listAllKeyValues(list)]//treat all decrypted values as sensitive to redact them from logs
}

function redactBeforeLogging(s) {//replace any decrypted values in s with black magic marker like "X#X#X#X#X#X#"
	for (let v of _redactions) s = s.replaceAll(v, 'X#'.repeat(v.length).slice(0, v.length))
	return s
}
function decryptedServerSecrets() {//true if we decrypted secrets, so we're running on a server that can use api keys, not a page
	return _alreadyDecrypted
}

//                  _    _           
//   ___ ___   ___ | | _(_) ___  ___ 
//  / __/ _ \ / _ \| |/ / |/ _ \/ __|
// | (_| (_) | (_) |   <| |  __/\__ \
//  \___\___/ \___/|_|\_\_|\___||___/
//                                   

const cookie_secure_prefix = '__Secure-'//causes browser to reject the cookie unless we set Secure and connection is HTTPS
const cookie_name_warning  = 'current_session_password'
const cookie_value_warning = 'account_access_code_DO_NOT_SHARE_'//wording these two to discourage coached tampering

export function composeCookieName() { return (isCloud() ? cookie_secure_prefix : '') + cookie_name_warning }
export function composeCookieValue(tag) { return `${cookie_value_warning}${tag}` }
export function parseCookieValue(value) {
	if (
		isText(value) &&//got something,
		value.length == cookie_value_warning.length+Limit.tag &&//length looks correct,
		value.startsWith(cookie_value_warning)) {//and prefix is intact,
		let tag = value.slice(-Limit.tag)//slice out the tag at the end of the cookie value
		if (isTag(tag)) {//and check it before we return it
			return tag
		}
	}
	return false//if any of that didn't work, don't throw, just return false
}


//                      _
//   ___ _ ____   _____| | ___  _ __   ___
//  / _ \ '_ \ \ / / _ \ |/ _ \| '_ \ / _ \
// |  __/ | | \ V /  __/ | (_) | |_) |  __/
//  \___|_| |_|\_/ \___|_|\___/| .__/ \___|
//                             |_|

//servers (nuxt workers, lambdas) send envelopes to each other 💌
//or have pages hold them to keep context between neighboring requests statelessly
//symmetric encryption means envelopes are authentic with secret contents that prevent tampering
//just watch out for a replayed envelope, or getting a valid envelope for one think and playing it right away someplace else

export async function sealEnvelope(action, duration, letter) {
	checkText(action)//action we'll add to letter and seal into envelope
	checkInt0(duration)//duration of milliseconds, we'll set expiration to the date this much time later than now

	letter.action = action
	letter.expiration = Now() + duration

	let symmetric = encryptSymmetric(cutAfterLast(Key('envelope, secret'), '_'))
	let envelope = await symmetric.encryptObject(letter)
	return envelope
}
export async function openEnvelope(action, envelope, options) {
	checkText(action)//required matching action; watch out for an attacker submitting a recently created envelope for another purpose!
	if (!envelope) toss('missing envelope', {action, envelope, options})

	let symmetric = encryptSymmetric(cutAfterLast(Key('envelope, secret'), '_'))
	let letter = await symmetric.decryptObject(envelope)//security check 0: letter was sealed by us earlier, was secret from holders, and could not have been tampered with (but remember, it could be moved, or replayed!)

	//security check 1: letters must have actions, and the action we found in the letter must match what we were given as expected
	checkSameText(action, letter.action)
	//security check 2: letters must have expiration ticks written in them
	checkInt1(letter.expiration)
	//security check 3: unless instructed to skip, toss if the letter has expired
	if (options?.skipExpirationCheck) {
		//caller has requested we skip the expiration check; if expiration means the user walked away for more than 20 minutes, we want to instruct them to try again, not blow up the page
	} else {
		if (isExpired(letter.expiration)) {//default for most situations where an expired envelope indicates tampering
			toss('expired', {action, envelope, options})
		}
	}
	//security check 4: if caller, trusted server code, provided the trusted browserHash in options, require letter's to match
	if (options?.browserHash) {
		if (!sameText(options.browserHash, letter.browserHash)) toss('transplanted', {action, envelope, options})
	}
	return letter
}

//  _            _
// | |_ __ _ ___| | __
// | __/ _` / __| |/ /
// | || (_| \__ \   < 
//  \__\__,_|___/_|\_\
//                    
/*
task 📋 A task is a plain object — no class, no factory, no methods. Handlers build one up and return it as the body of the response they return. The convention is four properties.

let task = {
	success: true,//if everything worked out
	outcome: 'BadSomething.',//or, a reason it didn't
	duration: Now() - t,//if you care about how long something took
	error: e,//caught from an unreliable service provider; our own code will just throw up and blow up
}
return task//the task object is the response body to the POST

.success is checked. If things worked out, .success === true, meaning the operation completed as intended; false means it didn't, but in a way the caller can handle gracefully — a taken name, wrong password, expired code. The page checks .success to decide what to do next on the happy or near-happy paths.

.outcome appears when !task.success, sorting what went wrong, giving the caller a machine-readable reason: 'InvalidCredentials.', 'NameNotAvailable.', 'CoolHard.', 'Expired.'. Action-style dotted string, same format as our action names. Not every failure needs one — if the only possible failure is "didn't work," falsey .success alone is enough.

.duration is optional. Measured manually with let t = Now() at the start and task.duration = Now() - t at the end.

.error is for service provider calls — the try-catch around fetchProvider, where a foreign API can fail in ways we can't predict. If our own code has a bug, it throws and propagates up, blowing up the page and logging an alert to staff. But when some third party service provider misbehaves, we catch the exception into .error and keep going.

Everything else is custom: .hits, .user, .cycles, .envelope, .otps, .lives, whatever the handler needs to communicate back. The task is just a bag of results shaped for its caller, as our convention for the response body from an api call.
*/
test(() => {
	let task = {success: true}//valid simple minimal and used lots of places
	if (task.success) ok(true)//returned as the response body, here's how you check it in the caller

	task = {outcome: 'WrongPassword.'}//didn't set success true
	ok(!task.success)//caller can still check for it
	ok(task.outcome == 'WrongPassword.')//and sort the unhappy path trail we're on, and choose where to go from here
	//none of this involves an exception; we reserve those for truly exceptional cases, user malice and staff mistake, not chaos user

	let t = Now()//sometimes you may want to record how long something took
	//do something that maybe takes some time...
	task.duration = Now() - t//here's the pattern to use to do that

	try {//let's say you're calling a third party api, either their code in our bundle, or HTTP out to their endpoint
		ok(true)//who knows what can happen in here
	} catch (e) { task.error = e }//instead of letting their mistake blow up our page, catch and pin the Error object they made
})

//   __      _       _     
//  / _| ___| |_ ___| |__  
// | |_ / _ \ __/ __| '_ \ 
// |  _|  __/ || (__| | | |
// |_|  \___|\__\___|_| |_|
//                         
/*
fetch ⚾ Three functions for three destinations. fetchWorker talks to our Cloudflare Workers — called from Vue components, Pinia stores, and Nuxt server handlers. fetchLambda talks to our AWS Lambdas — called from workers (with a sealed envelope proving server identity) or directly from pages (without one, since client JavaScript can't hold secrets). fetchProvider talks to third-party APIs — called from workers and lambdas, never from pages.

The trust boundary shapes everything. fetchWorker and fetchLambda call our own code, so exceptions throw upward — a 500 from our own endpoint is a bug, and bugs should blow up. fetchProvider calls foreign code. Your handler must wrap the call in try-catch, because a third-party API returning 500 is a Tuesday, not a bug.

All three use $fetch or ofetch. $fetch is Nuxt's fetch wrapper around ofetch — same module, but $fetch knows about universal rendering (short-circuits to a function call during SSR instead of an HTTP request), adds the base URL for /api routes, and stringifies JSON. ofetch underneath throws on non-2XX, which is the behavior we want everywhere. fetchWorker and fetchLambda always have $fetch because they always run inside Nuxt. fetchProvider runs in workers (Nuxt, has $fetch) and lambdas (no Nuxt, so we added ofetch directly) — the `const f` ternary picks whichever is available.

fetchWorker forwards the browser tag cookie during SSR. On the first page load, the server renders the page — there's no browser yet, so there's no cookie header on internal fetches. But the worker needs the browser tag to identify the session. Nuxt's SSR context has it (doorWorker extracted it from the original request), so fetchWorker reconstructs the cookie and forwards it. On the client this is unnecessary — the browser sends cookies automatically.

fetchLambda seals an envelope when called from a worker — a time-limited cryptographic proof that the caller is one of our servers. Pages can't seal envelopes because they don't have the server key. Each page-to-lambda route handles its own authentication instead; the upload page, for instance, obtains a permissionEnvelope from the worker first and includes it in every lambda call.

fetchProvider is deliberately minimal — doesn't default a method, doesn't makePlain the body, doesn't add headers. Third-party APIs vary too much. The pattern for using it:

	let task = {name: 'example'}
	let t = Now()
	try {
		task.response = await fetchProvider({url, options: {
			method: 'POST',
			headers: {},
			body: makePlain(body),
		}})
		if (task.response.success && task.response.id) task.success = true
	} catch (e) { task.error = e }
	task.duration = Now() - t
	return task

Wrap in try-catch because foreign APIs fail. Call makePlain yourself because the body might be FormData or a string, not always JSON. Examine the response and set task.success on proof it worked.

We don't use Nuxt's useFetch or useAsyncData — those return reactive refs for data that renders into the page; our fetching goes through Pinia stores with their own loading state. We don't use useRequestFetch — fetchWorker forwards the browser tag cookie manually, which is the only header that matters. We don't use axios, node-fetch, ky, or superagent — ofetch is already in the tree via Nuxt, throws on non-2XX by default, and does everything we need.
*/

export async function fetchWorker(route, action, body = {}) {//from a Pinia store, Vue component, or Nuxt api handler, fetch to a server api in a cloudflare worker
	checkRoute(route); checkAction(action)

	route = '/api'+route
	body = makePlain({...body, action})//$fetch automatically stringifies, but would throw on a method or circular reference

	//if this browser has a brownie for its userTag, include it in the body we POST
	let brownie = brownieRead()//most won't, only during a provisional enrollment flow, or sudo hour, and they expire quickly
	if (brownie) body.brownie = brownie//also won't if page code has called here on the server render, no local storage means no brownie

	let browserTag//with universal rendering, we may already be on the server! if so, we must forward the browser tag cookie
	if (import.meta.server && typeof useNuxtApp == 'function') browserTag = useNuxtApp().ssrContext?.event?.context?.browserTag
	let headers = browserTag ? {cookie: `${composeCookieName()}=${composeCookieValue(browserTag)}`} : {}

	const f = $fetch//used from Nuxt front end, so we always have Nuxt's $fetch
	let response = await f(route, {method: 'POST', headers, body})//throws if worker responds non-2XX; worker is first-party so that's what we want
	if (response?.brownie) brownieApply(response.brownie)//a response that touched the brownie commands BrownieSet. or BrownieDelete.; a response without the field says nothing, and the page leaves its storage alone
	return response
}
export async function fetchLambda({from, route, action, body = {}}) {//fetch to a Network 23 Lambda from a worker (with sealed envelope) or page (without)
	checkActions({action: from, actions: ['Page.', 'Worker.']}); checkRoute(route); checkAction(action)

	body = makePlain({...body, action})
	if (from == 'Worker.') body.envelope = await sealEnvelope('Network23.', Limit.handoff, {browserHash: getDoor().browserHash, tag: getDoor().tag})//workers prove identity with a sealed envelope; pages can't (no server key), so each page->lambda route handles its own auth. the letter carries the browser the worker is serving and the tag of the request it is serving, so the rows the lambda writes name the browser and gather with the worker's the way its own rows do

	const f = $fetch//used from Nuxt front end or Nuxt back end, either way, we always have Nuxt's $fetch
	return await f(lambda23(route), {method: 'POST', body})//no timeout of ours; the lambda's own limit in serverless.yml is what ends a quiet call
}
export async function fetchProvider({url, options}) {//from a worker or lambda, fetch to a third-party REST API
	checkUrl(url)
	checkText(options.method)//must explicitly indicate method

	const f = typeof $fetch == 'function' ? $fetch : ofetch//worker has Nuxt's $fetch; lambda uses ofetch directly, same underlying module
	return await f(url, options)//f is $fetch in worker, ofetch in lambda, and both throw on a non-2XX response code; no timeout unless the provider imposes one
}

export function lambda23(route) {//get the url of a Network 23 lambda function route, like '/message' or '/upload', running cloud or local
	if (isCloud()) {
		let keys = {
			'/message': 'message lambda url',//only workers may call these, so we even keep the lambda urls private
			'/upload':  'upload lambda url, public',//the upload page needs to work with the upload lambda directly
		}
		let url = Key(keys[route])
		if (!url) toss('unknown lambda route', {route, keys})
		return url
	} else {
		return 'http://localhost:4000/prod' + route//using Node to emulate Lambda and API Gateway (which we don't use in production at all anymore) serverless-offline runs lambdas here, with a great developer experience including hot module replacement 🥵
	}
}
export function originApex()   { return isCloud() ? `https://${Key('domain, public')}`       : `http://localhost:3000` }//nitro port
export function originDomain() { return isCloud() ? Key('domain, public')                    : `localhost:3000` }//just domain
//serverless framework's default port is 3000, but we customized to 4000; Nuxt has Nitro's default 3000; icarus runs vite on its default 5173

function checkUrl(s) { checkText(s); new URL(s) }//the browser's URL constructor will throw if the given text is not an absolute URL
function checkRoute(s) { checkText(s); if (!s.startsWith('/')) toss('form', {s}) }//confirm a route that starts with slash like "/hi"

















//      _                  
//   __| | ___   ___  _ __ 
//  / _` |/ _ \ / _ \| '__|
// | (_| | (_) | (_) | |   
//  \__,_|\___/ \___/|_|   
//                        

/*
oh, there's a knock at our front door! 🚪
cloudflare has invoked a worker and sent an event for us to respond to a request using nuxt
or, amazon has invoked a lambda and sent an event and context for us to respond

//copypasta for a worker api endpoint:
export default defineEventHandler(async (workerEvent) => {
	return await doorWorker('POST', {workerEvent, doorHandleBelow})
})

//copypasta for a lambda api endpoint:
export const handler = async (lambdaEvent, lambdaContext) => {
	return await doorLambda('POST', {lambdaEvent, lambdaContext, doorHandleBelow})
}

//copypasta for a handler where a module we host owns the request and the response, like @auth/core running the oauth flow:
export default defineEventHandler(async (workerEvent) => {
	return await doorWorkerLite({workerEvent, doorHandleBelow})
})

then write your code in doorHandleBelow() beneath
*/

export async function doorWorker(method, {
	actions,//a list of acceptable body.action tags, like ['CheckName.', 'TakeName.'] or whatever, so your action if doesn't need an else
	useTurnstile,//true to protect this api endpoint with cloudflare turnstile; the page must have given us body.turnstileToken
	workerEvent,//cloudflare event object
	doorHandleBelow,//your function that runs code specific to the request
}) {
	try {
		let door = {}, response, error
		try {

			door = await doorWorkerOpen({method, workerEvent})
			await doorWorkerCheck({door, actions, useTurnstile})
			let browserHash = await hashText(checkTag(door.workerEvent.context.browserTag))//the browser tag must always be present; toss if not a valid tag; valid tag passes through; hash to prevent worry of leaking back to untrusted page
			door.browserHash = browserHash
			door.brownie = await openBrownie({envelope: door.body?.brownie, browserHash})//if the page sent a brownie, pin the opened letter for request code to read and change in place; the door never matches users--request code touches only notes whose userTag matches the signed-in user it resolved from the database
			let brownieArrived = door.brownie ? makeText(door.brownie.notes) : ''//snapshot the notes as request code first sees them, so sealBrownie below can tell an untouched letter from a changed one
			response = await doorAsyncLocalStorageRun(door, () => doorHandleBelow({//run the handler with the door retrievable below it, so getDoor() answers anywhere below, however deep, and even through awaits! 🪄🎩
				door,//give our handler the door object, and convenient shortcut access to:
				query: door.query,//query string from a GET request
				body: door.body,//content body from a POST
				action: door.body?.action,
				headers: door.headers,
				browserHash,
			}))
			response.brownie = await sealBrownie({letter: door.brownie, browserHash, arrived: brownieArrived})//from what the letter now holds, command the page: a complete replacement when this request changed it, a delete when its notes are gone, or undefined, which vanishes when the response serializes--and also answers a carried letter left unchanged, so this response landing late can't clobber newer state with a stale copy

		} catch (e1) { error = e1 }
		try {

			let r = await doorWorkerShut({door, response, error})
			if (response && !error) return r

		} catch (e2) { await awaitLogAlert('door shut', {e2, door, response, error}) }
	} catch (e3) { console.error('[OUTER]', e3) }
	setResponseStatus(workerEvent, 500); return null
}
export async function doorLambda(method, {
	from,//who is allowed to call us here? trusted server code must hard-code "Worker." or "Page." in the call here
	actions,
	lambdaEvent, lambdaContext,//amazon event objects
	doorHandleBelow,
}) {
	try {
		//trusted server code must configure each lambda handler as accessible explicitly and exclusively from worker or page
		if (!(from == 'Worker.' || from == 'Page.')) toss('code', {from})
		//if we've configured the lambda calling us to talk directly to a page, we need to do the cors OPTIONS preflight
		if (from == 'Page.' && getLambdaMethod(lambdaEvent) == 'OPTIONS') return handleLambdaCorsPreflight(lambdaEvent.headers)

		let door = {}, response, error
		try {

			door = await doorLambdaOpen({from, method, lambdaEvent, lambdaContext})
			await doorLambdaCheck({door, actions})
			if (door.from == 'Worker.') door.browserHash = door.letter.browserHash//the browser the worker was serving, from the sealed letter, so a ledger row written below names it as the worker's rows do
			if (door.from == 'Worker.' && isTag(door.letter.tag)) door.tag = door.letter.tag//and the request it is serving, so the rows we write here gather with the ones it wrote; a letter without a tag, which is what an older worker sends during a deploy, leaves the tag this door minted
			response = await doorAsyncLocalStorageRun(door, () => doorHandleBelow({
				door,
				query: door.query,//lambda GET not in use, but here for the future, ttd november2025
				body: door.body,
				action: door.body?.action,
			}))

		} catch (e) { error = e }
		try {

			let r = await doorLambdaShut({door, response, error})
			if (response && !error) return r

		} catch (e2) { await awaitLogAlert('door shut', {e2, door, response, error}) }
	} catch (e3) { console.error('[OUTER]', e3) }
	let headers = {'Content-Type': 'application/json'}
	if (from == 'Page.') handleLambdaCorsResponse(headers)
	return {statusCode: 500, headers, body: ''}//body must be string, not null, for lambda function urls
}
export async function doorWorkerLite({//the third door: doorWorker with fewer requirements in the middle, for a handler where a module we host owns the request and the response, like @auth/core under /api/oauth. lighter because it pins no method, leaves the body unread, asks for no action, and runs no brownie. the hull is the same as the other doors', and so is the log when the handler threw; what differs is the answer: rather than a 500 to a fetch that can handle one, a redirect for the browser, which is mid-navigation and can only follow one, to error3, which shows error.vue
	workerEvent,//nitro's event, which the module reads as a web Request
	doorHandleBelow,//your function that runs the module and governs its response
}) {
	try {
		let door = {}, response, error
		try {

			door = await doorWorkerLiteOpen({workerEvent})
			//no check step here: there is no action to check against a list, and the module validates its own request
			let browserHash = await hashText(checkTag(door.workerEvent.context.browserTag))
			door.browserHash = browserHash
			response = await doorAsyncLocalStorageRun(door, () => doorHandleBelow({
				door,
				workerEvent,//the module wants the raw event, to read the request its own way
				browserHash,
			}))

		} catch (e1) { error = e1 }
		try {

			let r = await doorWorkerLiteShut({door, response, error})
			return r//always, not only on success: on error r is the redirect to error3, where the other doors return null and fall through to the 500 below

		} catch (e2) { await awaitLogAlert('door shut', {e2, door, response, error}) }
	} catch (e3) { console.error('[OUTER]', e3) }
	setResponseStatus(workerEvent, 500); return null
}

/*
note on this design catching exceptions
e1 is likely, on bad user input
e2 shouldn't happen, if it does it means there's an error in code, probably missing an import
e3 means awaytLogAlert threw, we can't trust any of our own code anymore
so, we use console.error, which won't show up in datadog,
but should still be findable in the amazon or cloudflare dashboard
*/

/*
Getting the door from code below it

Everything a request knows about itself is on the door, and each of the three doors hands the door to the handler below it. A ledger write happens several calls further down, in code with no business taking a request as a parameter, so the door has to reach it another way. Not a module variable: one isolate on Cloudflare interleaves requests at every await, and request A would read request B's door whenever they overlap. AsyncLocalStorage is the mechanism built for this: Node's request-scoped context, in Node since version 12, native in workerd under the nodejs_compat flag the worker turns on, and implemented by every serverless JavaScript runtime that matters, with a language proposal following it. run(door, f) sets door as the store's current value, calls f, and stamps every continuation f creates with that value, so when an await resumes, even after other requests have run on the same isolate, the runtime reinstates this request's door before the resumed code asks for it. The door follows the chain of continuations rooted in f, and only that chain. It costs a reference per continuation and promises nothing about lifetime.

The api is two ends. Each door invokes its handler through doorAsyncLocalStorageRun, the single writer. Code that needs the request calls getDoor. Outside any door there is no store: a script, a cron, a test without the grid door, a handler that hosts a module without wearing doorWorkerLite. getDoor tosses there on purpose, because a ledger row written with no request behind it is a mistake to fix in code, and the grid runner opens a test door around its tests.
*/
let _doorAsyncLocalStorage//the one AsyncLocalStorage instance, holding the door for everything running below one; unset until the first door runs on this isolate
async function _doorAsyncLocalStorageLoad() {//the instance, importing and constructing it the first time
	if (!_doorAsyncLocalStorage) {//the first door to run on this isolate pays for the import; every door after finds it here
		let {asyncHooks} = await asyncHooksDynamicImport()//level1 keeps every dynamic import in one place; this one is loaded here, the first time a door runs, never by the page
		_doorAsyncLocalStorage = new asyncHooks.AsyncLocalStorage()//one instance for the whole isolate; the separation between requests happens inside it, per continuation, not by having many
	}
	return _doorAsyncLocalStorage
}
export async function doorAsyncLocalStorageRun(door, f) {//call f now, with door retrievable from getDoor() anywhere below f, however many calls deep and across every await
	let storage = await _doorAsyncLocalStorageLoad()
	return await storage.run(door, f)//run sets door as the current value, calls f, and stamps every continuation f creates with door; when f settles, the current value reverts to what it was, so nothing outside sees the door
}
export function getDoor() {//the door above the code asking. tosses rather than returning false when nothing above opened one, because no code that asks for a door may run without one: a ledger write with no request behind it is a bug to fix in code, not a row with blanks
	let door = _doorAsyncLocalStorage ? _doorAsyncLocalStorage.getStore() : undefined//undefined until the first door has run on this isolate, and outside any run after that: a script, the page, a test without the grid door, a hosted module without doorWorkerLite
	if (!door) toss('no door', {door})
	return door
}

function _doorWorkerHeaders({workerEvent}) {//the start of a door any worker request has from its headers alone: the event, the origin, the ip, the geography, and the browser; doorWorkerOpen and doorWorkerLiteOpen both begin here
	let door = {}
	door.workerEvent = workerEvent//save everything they gave us about the request
	door.headers = getWorkerHeaders(workerEvent)
	door.origin = headerOrigin({headers: door.headers})//put together the origin url like "https://cold3.cc" or "http://localhost:3000"
	door.ip = toStringOrBlank(headerGetOne(door.headers, 'cf-connecting-ip'))//the address cloudflare saw, or blank without cloudflare, like local development
	door.geography = headerGeography({headers: door.headers})//and where cloudflare placed it, or {} without cloudflare
	door.browser = headerBrowser({headers: door.headers})//the browser's own account of itself, its agent string
	door.tag = Tag()//this request's own tag, which every ledger row it writes carries in door_tag, so the records of one request gather under one filter
	return door
}

async function doorWorkerOpen({method, workerEvent}) {
	let sources = []//collect possible sources of environment variables; there are a lot of them 😓
	if (defined(typeof process) && process.env) {
		sources.push({note: 'w10', environment: process.env})
	}//seeing w10 both local and cloud; local makes sense, but not sure if cloud is coming from bundle or dashboard, ttd november2025
	if (workerEvent.context?.cloudflare?.env) {
		sources.push({note: 'w20', environment: workerEvent.context.cloudflare.env})
	}//seeing w20 local always and cloud sometimes, which is super weird
	if (workerEvent.context?.env) {
		sources.push({note: 'w30', environment: workerEvent.context.env})
	}//seeing w30 never
	if (workerEvent.platform?.env) {
		sources.push({note: 'w40', environment: workerEvent.platform.env})
	}//seeing w40 never
	if (typeof useRuntimeConfig == 'function') {
		let c = useRuntimeConfig(workerEvent)
		if (c) sources.push({note: 'w50', environment: c})//seeing flow reach here local and cloud
	}//seeing w50 never, which is ironic as this is the correct Nuxt way to do things! ttd december2025 probably because you aren't setting nuxt.config.js configuration.runtimeConfig.name1 = process.env.name1 so you could do that
	await decryptKeys('worker', sources)

	let door = _doorWorkerHeaders({workerEvent})//make door object to bundle everything together about this request we're doing, starting with what the headers say

	let requestMethod = getWorkerMethod(workerEvent)
	if (method != requestMethod) toss('method mismatch', {method, requestMethod, door})//check the method
	door.method = method//save the method
	if (method == 'GET') {
		door.query = getWorkerQuery(workerEvent)//parse the params object from the request url using unjs/ufo

		//authenticate worker get request: (0) block entirely!
		toss('worker get not in use', {door})

	} else if (method == 'POST') {
		door.body = await getWorkerBody(workerEvent)//safely decode the body of the http request; await because it may still be arriving!

		//authenticate worker post request: (1) https; (2) origin omitted or valid
		checkForwardedSecure(door.headers)
		checkOriginOmittedOrValid(door.headers)

	} else { toss('method not supported', {door}) }
	return door
}
async function doorLambdaOpen({from, method, lambdaEvent, lambdaContext}) {
	let sources = []//unlike the cloudflare code above, the lambda event and context objects do not contain environment variables
	if (defined(typeof process) && process.env) {
		sources.push({note: 'l10', environment: process.env})
	}//seeing l10 both local and cloud; must be built into server bundle because there is no dashboard source
	await decryptKeys('lambda', sources)

	let door = {}//our object that bundles together everything about this incoming request
	door.from = from
	door.tag = Tag()//a tag of our own, which the worker's overwrites below when a worker sent us; a page reaching us directly starts its own request here

	door.lambdaEvent = lambdaEvent//save everything amazon is telling us about it
	door.lambdaContext = lambdaContext
	door.headers = lambdaEvent.headers
	door.origin = headerOrigin({headers: door.headers})//the function url's host and forwarded protocol, assembled the way the worker door assembles its origin
	door.ip = toStringOrBlank(isCloud() ? lambdaEvent.requestContext?.http?.sourceIp : lambdaEvent.requestContext?.identity?.sourceIp)//the address that reached the function url, from payload format 2.0 in the cloud and the older api gateway format serverless-offline sends locally
	door.geography = {}//no cloudflare stands in front of a lambda, so where the ip is stays unknown, and {} means exactly that
	door.browser = headerBrowser({headers: door.headers})//the agent string of whoever called: a browser, or the worker's fetch
	//^ the four cells a ledger row reads from the door, the same four the worker doors carry

	let requestMethod = getLambdaMethod(lambdaEvent)
	if (method != requestMethod) toss('method mismatch', {method, requestMethod, door})//method is what code requires; enforce it
	door.method = method
	if (method == 'GET') {
		door.query = lambdaEvent.queryStringParameters

		//authenticate lambda get request: (0) block entirely!
		toss('lambda get not in use', {door})//when you do uploads, you'll probably need to add requests for signed URLs to upload to S3 here, ttd november2025

	} else if (method == 'POST') {
		door.bodyText = lambdaEvent.body//with amazon, we get here after the body has arrived, and we have to parse it
		door.body = makeObject(door.bodyText)

		//authenticate lambda post request: (1) https; (2) origin correct for worker or page
		checkForwardedSecure(lambdaEvent.headers)
		if (door.from == 'Worker.') { checkOriginOmitted(lambdaEvent.headers) }//worker to lambda: origin must be absent
		else if (door.from == 'Page.') { checkOriginValid(lambdaEvent.headers) }//page to lambda: origin must be present and known

	} else { toss('method not supported', {door}) }
	return door
}
async function doorWorkerLiteOpen({workerEvent}) {
	let sources = []//the same nuxt worker as doorWorkerOpen, so the same places its environment variables may be, under this door's own codes, so a log says which door decrypted, and so the two can differ the day a hosted module's entry point finds keys somewhere else
	if (defined(typeof process) && process.env) {
		sources.push({note: 'e10', environment: process.env})
	}//env built into the worker bundle at deploy
	if (workerEvent.context?.cloudflare?.env) {
		sources.push({note: 'e20', environment: workerEvent.context.cloudflare.env})
	}//the cloudflare runtime env nitro hangs on the request event
	await decryptKeys('lite', sources)

	let door = _doorWorkerHeaders({workerEvent})//make door object to bundle everything together about this request we're doing, starting with what the headers say

	door.method = getWorkerMethod(workerEvent)//no method to enforce: the module routes both, so the door records which arrived
	if (door.method == 'GET') {//the provider's callback, and the flow's own redirects; nothing of ours to parse

		//authenticate lite get request: (1) https
		checkForwardedSecure(door.headers)

	} else if (door.method == 'POST') {//the form that starts the flow; the body stays unread, the module parses it itself

		//authenticate lite post request: (1) https; (2) origin omitted or valid, the same-origin check we rely on in place of the module's csrf check, which the handler skips
		checkForwardedSecure(door.headers)
		checkOriginOmittedOrValid(door.headers)

	} else { toss('method not supported', {door}) }
	return door
}

async function doorWorkerCheck({door, actions, useTurnstile}) {

	//make sure the action the page wants is in the api endpoint code's hardcoded list of actions it expects
	checkActions({action: door.body?.action, actions})

	//if the api endpoint code requires cloudflare turnstile, make sure the page sent a valid token
	if (useTurnstile || door?.body?.action?.includes('Turnstile')) {
		await checkTurnstileToken(door.body.turnstileToken, door.ip)
	} else if (door?.body?.turnstileToken) {//notice the coding mistake of a page sending a token the server does not require!
		toss('code', {note: 'the page posted a turnstile token to a route or action that does not require it'})
	}
}
async function doorLambdaCheck({door, actions}) {

	//make sure the action the page wants is in the api endpoint code's hardcoded list of actions it expects
	checkActions({action: door.body?.action, actions})

	//if this is a lambda for workers, make sure they include the standard envelope that proves they're our servers not attackers
	if (door.from == 'Worker.') {//this lambda endpoint is configured to be called by trusted code in a worker
		//the worker must prove it's one of our servers, not some random outsider, by including a valid envelope, which can only be sealed with a server secret
		door.letter = await openEnvelope('Network23.', door?.body?.envelope)//throws on missing, wrong action, or expired
	} else if (door.from == 'Page.') {//this lambda endpoint is configured to be called by potentially compromised javascript on a page
		//no standard envelope; each endpoint fashions its own authentication
	}
}

async function doorWorkerShut({door, response, error}) {
	door.response = response
	door.error = error

	let r
	if (error) {//processing this request caused an error
		logAlert('door worker shut', {body: door.body, response, error})//tell staff about it
		r = null//return no response
	} else if (door.method == 'POST') {
		r = makePlain(response)//nuxt will stringify and add status code and headers, make plain to see into errors and not throw if there's a method or a circular reference!
	}
	await awaitDoorPromises()
	return r
}
async function doorLambdaShut({door, response, error}) {
	door.response = response
	door.error = error

	let r
	if (error) {
		logAlert('door lambda shut', {body: door.body, response, error})
		r = null
	} else {
		let headers = {'Content-Type': 'application/json'}
		if (door.from == 'Page.') handleLambdaCorsResponse(headers)//missing or mismatched access control allow origin will cause the (trustworthy) browser to swallow the response rather than giving it to the (suspect) script on the page
		r = {statusCode: 200, headers, body: makeText(response)}//by comparison, amazon wants it raw
	}
	await awaitDoorPromises()
	return r
}
async function doorWorkerLiteShut({door, response, error}) {
	door.response = response
	door.error = error

	let r
	if (error) {//our own code or the module threw: a database write below, a key that didn't decrypt, the module crashing; ours or our infra, not the provider
		logAlert('door lite shut', {method: door.method, response, error})//tell staff about it; only cells that are plainly absent when the open itself threw and the door is still empty
		r = new Response(null, {//a web Response, the shape the module's own answers take, so h3 sends it the same way
			status: 303,//the redirect built for after a POST: the browser always follows it with a GET and never resends the body, where a 302 leaves the method to the browser and a 307 keeps the POST on purpose
			headers: {location: '/error3'},//the browser is mid-navigation and can only follow a redirect, so send it to the landing page that shows error.vue; the error is in the log above, not in the url
		})
	} else {
		r = response//the module's own response, passed through untouched
	}
	await awaitDoorPromises()
	return r
}

//                           _ _         
//  ___  ___  ___ _   _ _ __(_) |_ _   _ 
// / __|/ _ \/ __| | | | '__| | __| | | |
// \__ \  __/ (__| |_| | |  | | |_| |_| |
// |___/\___|\___|\__,_|_|  |_|\__|\__, |
//                                 |___/ 
/*
The security checks above are *in addition to* default and configured Cloudflare and Amazon settings
and, in addition to how we've configured CORS with both providers
Here are the checks above visualized as an ASCII table:

				worker                          lambda
				------                          ------
GET  |  0 block(iv)                     0 block(v)

POST |  1 https                         1 https
				2 origin omitted or valid(iii)  2 origin omitted(i)
																				3 access code(ii)

Notes: (i) The Network 23 Application Programming Interface is exclusively for server to server communication; no pages allowed
(ii) the worker and lambda have shared a secret securely stored in both server environments
(iii) valid only would allow page access, but we must also allow omitted for SSR to work
(iv) all site APIs are POST; we block GET entirely
(v) similarly, there are no GET lambdas; note that this whole grid is for api.net23.cc; vhs.net23.cc is the cloudfront function which does its own checks of the method and origin and referer headers
*/
export function checkForwardedSecure(headers) { if (isLocal()) return//skip these checks during local development
	let n = headerCount(headers, 'X-Forwarded-Proto')
	if (n == 0) {
		//seeing CloudNuxtServer with headers just {accept, content-type, and host: "localhost"} when $fetch calls an api endpoint to render on the server during universal rendering, so making X-Forwarded-Proto required doesn't work
	} else if (n == 1) {
		let v = headerGet(headers, 'X-Forwarded-Proto')
		if (v != 'https') toss('x forwarded proto header not https', {n, v, headers})
	} else { toss('multiple x forwarded proto headers', {n, headers}) }
}
function getWorkerQuery(workerEvent) { return h3v1_getQuery(workerEvent) }//for h3 v1 this is a method,
function getWorkerHeaders(workerEvent) { return workerEvent.req.headers }//but this is just a property dereference
function getWorkerMethod(workerEvent) { return workerEvent.req.method }//abstracted these to refactor here when nitro migrates to h3 v2
function getLambdaMethod(lambdaEvent) {
	return (isCloud() ? lambdaEvent.requestContext?.http?.method//deployed to cloud, lambda function urls use payload format version 2.0
		: lambdaEvent.httpMethod)//running locally, object arrives in older api gateway format
}
async function getWorkerBody(workerEvent) { return await h3v1_readBody(workerEvent) }
export function checkOriginOmittedOrValid(headers) {
	let n = headerCount(headers, 'Origin')
	if (n == 0) {}//omitted is fine
	else if (n == 1) { checkOriginValid(headers) }//if exactly one origin header is present, then make sure it's valid
	else { toss('headers malformed with multiple origin', {headers}) }//headers malformed this way would be very unusual
}
export function checkOriginOmitted(headers) {
	if (headerCount(headers, 'Origin')) toss('origin must not be present', {headers})
}
export function checkOriginValid(headers) {
	if (!isOriginValid(headers)) toss('origin not valid', {headers})
}
export function isOriginValid(headers) { if (isLocal()) return true//skip these checks during local development
	let n = headerCount(headers, 'Origin')
	if (n != 1) return false
	let v = headerGet(headers, 'Origin')
	return v == originApex()
}

export function headerCount(headers, name) {
	let n = 0
	Object.keys(headers).forEach(header => { if (sameIgnoringCase(header, name)) n++ })//Cloudflare lowercases header names, while Amazon leaves them in Title-Case like the HTTP standard. JavaScript object property names are case sensitive, so a collision like {name: "value1", Name: "value2"} is possible. so here, we deal with all that ;)
	return n
}
export function headerGet(headers, name) {
	let v = null
	Object.keys(headers).forEach(header => { if (sameIgnoringCase(header, name)) v = headers[header] })
	return v
}
test(() => {
	let o = {name: 'value1', Name: 'value2'}//javascript property names are unique case sensitive, so case insensitive collisions like this are possible!
	ok(o.name == 'value1' && o.Name == 'value2')

	ok(0 == headerCount({},                                                'Origin'))
	ok(1 == headerCount({'origin': 'o1'},                                  'Origin'))
	ok(2 == headerCount({'referer': 'r1', 'origin': 'o1', 'Origin': 'o2'}, 'Origin'))

	ok(null === headerGet({'referer': 'r1'}, 'Origin'))
	ok('o1' == headerGet({'origin': 'o1'},   'Origin'))
	ok('o1' == headerGet({'ORIGIN': 'o1'},   'Origin'))
})

export function headerGetOne(headers, name) {
	if (!headers)                     toss('no headers',    {headers, name})
	if (!Object.keys(headers).length) toss('empty headers', {headers, name})
	let n = headerCount(headers, name)
	if      (n == 0) return undefined//return undefined so you can set a property that will be omitted by stringification
	else if (n == 1) return headerGet(headers, name)
	else             toss('overlapping headers', {headers, name})
}

function headerOrigin({headers}) {
	return (
		toStringOrBlank(headerGetOne(headers, 'x-forwarded-proto'))
		+ '://' +
		toStringOrBlank(headerGetOne(headers, 'host'))
	)
	//just in cloudflare, we need the origin like "http://localhost:3000" or "https://cold3.cc"
	//from chat and observation, we assemble it from two headers
	//workerEvent.req.url should be useful, but it's just the route, like "/api/something", which is the part we don't need!
	//the lambda door assembles its origin from the same two headers, which a function url sets the same way
}
function headerGeography({headers}) {//where cloudflare placed the request's ip, from the headers it adds: country always, and city, region, and postal when it knows them; a key cloudflare didn't send stays absent, and without cloudflare the object is {}
	let geography = {}
	let country = headerGetOne(headers, 'cf-ipcountry');   if (country) geography.country = country
	let city    = headerGetOne(headers, 'cf-ipcity');      if (city)    geography.city    = city
	let region  = headerGetOne(headers, 'cf-region-code'); if (region)  geography.region  = region
	let postal  = headerGetOne(headers, 'cf-postal-code'); if (postal)  geography.postal  = postal
	return geography
}
test(() => {
	ok(makeText(headerGeography({headers: {host: 'localhost:3000'}})) == '{}')//no cloudflare, no geography
	let g = headerGeography({headers: {host: 'cold3.cc', 'cf-ipcountry': 'US', 'cf-ipcity': 'Akron', 'cf-region-code': 'OH', 'cf-postal-code': '44301'}})
	ok(g.country == 'US' && g.city == 'Akron' && g.region == 'OH' && g.postal == '44301')
	ok(!('city' in headerGeography({headers: {host: 'cold3.cc', 'cf-ipcountry': 'US'}})))//only the country, when that's all cloudflare knew
})
function headerBrowser({headers}) {//the browser's account of itself from the headers: its user-agent string, or {} on the rare request that sends none
	let browser = {}
	let agent = headerGetOne(headers, 'user-agent'); if (agent) browser.agent = agent
	return browser
}
test(() => {
	ok(headerBrowser({headers: {host: 'cold3.cc', 'user-agent': 'Mozilla/5.0'}}).agent == 'Mozilla/5.0')
	ok(makeText(headerBrowser({headers: {host: 'cold3.cc'}})) == '{}')//no agent header, no claim
})

/*
CORS

our page at cold3.cc calls our lambdas at on.aws; not the same domain!
browsers block scripts from reading cross-origin responses
script still calls us, we still reply, but the (trustworthy) browser swallows the response
rather than giving it to (potentially malicious) javascript on a page from some random domain

two enforcers here:
(1) we check incoming Origin header, returning 403 if unknown
(2) browser checks our Access-Control-Allow-Origin response header,
swallowing our response rather than giving it to script on a page from a domain that's not ours

this protects a user with a trustworthy browser which has navigated onto a malicious site at an unknown domain
the attacker themselves can spoof Origin with curl or their own modified browser
but cannot prevent a target victim's trustworthy browser from setting Origin to us honestly,
and correctly not delivering a response from us to script on a foreign domain
*/
function handleLambdaCorsPreflight(headers) {//browsers send OPTIONS before POST to ask if that's going to work; this is the CORS preflight
	if (isOriginValid(headers)) {//the origin domain the browser wrote into the headers to us is ok
		return {
			statusCode: 204,//preflight success
			headers: {
				'Access-Control-Allow-Origin': originApex(),//we tell the browser we only talk to script at our domain
				'Access-Control-Allow-Methods': 'POST, OPTIONS',//we accept POST (the real request) and OPTIONS (this preflight)
				'Access-Control-Allow-Headers': 'Content-Type',//page is allowed to send Content-Type header
				'Access-Control-Max-Age': ''+(2*Time.hour / Time.second),//2 hours in seconds as a string; if we said longer, Chrome would cut to 2 hours, anyway; tell the browser that it can use this answer for the next 2 hours, rather than asking OPTIONS before every POST
			},
			body: '',//no content; just the headers above matter
		}
	} else {
		return {statusCode: 403, headers: {}, body: ''}//unknown origin; reject without revealing anything
	}
}
function handleLambdaCorsResponse(headers) {
	headers['Access-Control-Allow-Origin'] = originApex()//every response needs this header, not just the preflight
}

//      _                                              _               
//   __| | ___   ___  _ __   _ __  _ __ ___  _ __ ___ (_)___  ___  ___ 
//  / _` |/ _ \ / _ \| '__| | '_ \| '__/ _ \| '_ ` _ \| / __|/ _ \/ __|
// | (_| | (_) | (_) | |    | |_) | | | (_) | | | | | | \__ \  __/\__ \
//  \__,_|\___/ \___/|_|    | .__/|_|  \___/|_| |_| |_|_|___/\___||___/
//                          |_|                                        
/*
Work that outlives the response, and why we run our own version of it

A request sometimes starts work whose result nobody is waiting for, a log going to Datadog above all. The tempting shape is to fire it off and return the response at once, and both platforms punish that shape in their own way. Cloudflare tears the isolate down once it has sent the response. Lambda freezes the execution environment the instant the handler resolves, and the frozen promise either thaws much later inside a different invocation, with confusing results, or never runs at all. Either way the work vanishes, and it vanishes quietly, which is the worst way to lose it.

Cloudflare offers a way out, ctx.waitUntil, which holds the isolate open until a promise we hand it settles. We don't use it, for two reasons that each stand alone. We watched it fail to wait often enough that we stopped trusting it. And icarus is one library running on both platforms, where Lambda has nothing equivalent to offer, so a rule only half our code can follow is not a rule.

Hence this section. keepPromise pushes a promise into _doorPromises, a module-scoped array, and every door awaits that array before it returns, racing it against four seconds so no request hangs waiting on a sluggish log. The module scope is the point rather than an accident: nothing threads through the call stack, so code anywhere can park work without the door above it knowing.

Know the weaknesses before leaning on this. Cloudflare gives every request a fresh isolate, but Lambda does not, so a busy function fills this one array from several requests at once, and whichever door shuts first sweeps up everybody's promises and races them against its own four seconds. A route wearing no door never drains the array at all, and work we park there survives only if some later doored request happens along while the environment still lives. The race simply abandons whatever is still running when it ends. So a Datadog line can go missing here, which we accept, because Datadog is all this carries now: dog, logAudit, and logAlert.

The direction is away from all of it. Every write to the database already awaits, deliberately, and an awaited round trip to Supabase costs about a hundred milliseconds. We would rather pay that on the paths that mutate than trust an environment we don't control to finish what we started, and when the logging apparatus comes down this section goes with it. The trade we are choosing, and it is worth saying plainly rather than discovering later: a hundred milliseconds here and there, in exchange for simplicity and for knowing that what we wrote actually landed.
*/
const durationWait = 4*Time.second//only wait 4 seconds for parallel promises to finish before returning the web response, which can cause cloudflare and amazon to tear down the execution environment
let _doorPromises = []
export function keepPromise(p) {//instead of awaiting p, add it here to keep going in parallel, and keep the promise of waiting for it at the end
	_doorPromises.push(p
		.then(result => ({success: true, result}))
		.catch(error => ({success: false, error})))//wrap the promise so we can get its result or error, and to prevent it from throwing
}
//v ttd october2024 remove export when count2 is using door properly
export async function awaitDoorPromises(door) {//takes door just to log it
	let results = []
	if (_doorPromises.length) {//we've got some promises to wait for
		let note1 = _doorPromises.length

		//all the added door promises have been running in parallel, combine them now to wait for them all to finish
		let all = Promise.all(_doorPromises); _doorPromises = []//move the promises from the array to all

		//make a time limit promise to make sure we don't wait too long
		let limit = new Promise((resolve) => {
			setTimeout(() => { resolve([{success: false, timeout: true, error: 'gave up waiting'}]) }, durationWait)
		})

		//race the slowest door promise against the time limit
		let start = Now()
		results = await Promise.race([all, limit])
		let note2 = Now() - start
		//await awaitDog(`raced ${note1} door promises for ${note2}ms`)
		/*
		note that this can't throw
		we've wrapped each door promise above with a .catch()
		and the time limit promise calls resolve() with success false, not reject()
		*/

		//if a door promise failed, or we hit the timeout, log it as an alert
		if (results.some(result => !result.success)) await awaitLogAlert('door promises rejected or timed out', {door, results})
		//but, don't toss; we still return a successful web response back up to the client
	}
	return results
}
noop(async () => {//a demonstration of waiting for door promises, success and fail, fast and slow

	//change between 1 and 10 seconds, and with and without failing door promises, to see different behaviors working
	const durationSlow = 1*Time.second
	const addFailures = true//for instance, 10 seconds and false failures shows the time limit working

	const durationFast = 200
	function bad(s) { return s.push('!') }//pass in a string to have it throw a type error

	//make a full variety of promises
	let p1 = Promise.resolve('already succeeded')
	let p2 = Promise.reject('already failed')
	let p3 = new Promise((resolve, reject) => { resolve('immediate success') })
	let p4 = new Promise((resolve, reject) => { bad('immediate failure'); resolve('resolution4') })
	let p5 = new Promise((resolve, reject) => { setTimeout(() => { resolve('quick success') }, durationFast) })
	let p6 = new Promise((resolve, reject) => { setTimeout(() => {
		//bad('quick failure'); resolve('resolution6')
		reject(new Error('quick failure'))
		/*
		you want to call bad to have it throw
		this works fine in p4 above
		but here, something about set timeout, javascript, or your stack catches it too early
		super weird but moving on
		*/
	}, durationFast)})
	let p7 = new Promise((resolve, reject) => { setTimeout(() => { resolve('slow success') }, durationSlow) })

	//they're all already started and running in parallel; add them to the door promises array
	keepPromise(p1)//successes
	if (addFailures) keepPromise(p2)
	keepPromise(p3)
	if (addFailures) keepPromise(p4)
	keepPromise(p5)
	if (addFailures) keepPromise(p6)
	keepPromise(p7)

	//returning the web response can cause amazon and cloudflare to tear down the execution environment immediately!
	//so, before we return from the request handler, we await all the promises we added
	//but in case there's a really slow one, we also give up after 4 seconds
	log('start time')
	let results = await awaitDoorPromises()//returns when all are done, or the timeout happened first
	log(look(results))
})
noop(() => {//first, a demonstration of a promise race
	let p1 = new Promise((resolve, reject) => { setTimeout(() => { resolve('quick success')  }, 1*Time.second) })
	let p2 = new Promise((resolve, reject) => { setTimeout(() => { reject('gave up waiting') }, 2*Time.second) })
	let p3 = new Promise((resolve, reject) => { setTimeout(() => { resolve('slow success')   }, 3*Time.second) })

	log("and, they're off!")//logs below won't show up in icarus; look at console in the browser
	Promise.race([p1, p2]).then((result) => {
		log('1 versus 2 race result:', look(result))//hits here, quick success, after 1 (not 2) seconds
	}).catch((error) => {
		log('1 versus 2 race error:', look(error))
	})
	Promise.race([p3, p2]).then((result) => {
		log('3 versus 2 race result:', look(result))
	}).catch((error) => {
		log('3 versus 2 race error:', look(error))//hits here, gave up waiting, after 2 (not 3) seconds
	})
})

//      _                    _                             _      
//   __| | ___   ___  _ __  | |__  _ __ _____      ___ __ (_) ___ 
//  / _` |/ _ \ / _ \| '__| | '_ \| '__/ _ \ \ /\ / / '_ \| |/ _ \
// | (_| | (_) | (_) | |    | |_) | | | (_) \ V  V /| | | | |  __/
//  \__,_|\___/ \___/|_|    |_.__/|_|  \___/ \_/\_/ |_| |_|_|\___|
//                                                                

/*
The brownie is a secure place for the user at a browser to keep state from the server--a sealed letter parked in localStorage that survives refreshes and spa lifetimes, opaque to the page, which can neither read nor forge it. It is not authentication and not a JWT: the browserTag cookie identifies the browser, the Browser credential row links it to a signed-in user, and the brownie holds only what's ephemeral--the provisional records of in-flight flows, like a totp secret between the qr scan and the first code, the codes of live otp challenges, or someday sudo permission, each note labeled to die in about twenty minutes. It's the sealed-session lineage (Rails CookieStore, h3's own useSession) rather than a session store on KV or Redis, because ephemeral state deserves neither a second database nor Supabase's durability--with three reasoned deviations: localStorage instead of a cookie (the ciphertext rode every request's headers for nothing, and 4KB caps growth), explicit body carriage the server reads on purpose, and per-note owners, which neither lineage has.

The letter carries browserHash and notes, and each note names its own type, expiration, and owner. That one shape does most of the work: housemates sharing a browser profile share the letter, notes mixed, and each flow touches only notes whose userTag matches the user it resolved--so Alice finishing her enrollment reseals a letter still carrying the note Bob needs, a note can be owned by nobody yet for sign-up flows before a tag exists, and nothing in devtools reveals who is mid-flow, since owners live only inside the ciphertext.

On the wire, fetchWorker sends the held ciphertext up with every POST, and the response commands a complete replacement (BrownieSet.), a delete (BrownieDelete.), or says nothing--replace-always, never an edit. Silence is load-bearing in both directions: a response to a request that departed brownie-less, or that carried the letter and left it unchanged, must say nothing, or its late-landing stale reply would clobber what the page stored after it departed. The one race that remains--two tabs mutating at once, last writer wins--is accepted deliberately: it costs at worst a restarted twenty-minute flow, and every flow re-validates against the database at the moment it matters.

The door never tosses over a brownie. A poisoned entry would otherwise blow up every page load until someone cleared localStorage by hand, so every failure at open--junk that won't decrypt, a sealed browserHash that disagrees with the one the request's cookie proves, an old letter shape from before a deploy, a malformed or expired note--degrades to an empty letter, which the response turns into BrownieDelete., cleaning the browser up in one request.

To move a new flow in: the door hands request code the open letter as door.brownie--set your note with a type, an expiration, and an owner through the brownie vocabulary below, and the door seals whatever the letter holds on the way out. That's the whole contract.
*/

function brownieRead() {//the sealed ciphertext this browser is holding, or blank for nothing--text or blank; tabs share the entry and read fresh at each use; private to level2, with fetchWorker and brownieHeld its only callers
	try {
		if (!defined(typeof localStorage)) return ''//no localStorage off the page; a plain platform check rather than a nuxt build flag, because icarus stays framework-agnostic
		return localStorage.getItem('brownie') || ''
	} catch (e) { return '' }//a browser set to block site data throws on any localStorage touch, even the typeof probe above--a legitimate try/catch at the platform boundary, degrading those browsers to holding nothing, so flows there don't survive a refresh
}
export function brownieHeld() {//true when this browser is holding a brownie--presence only, never contents; lets the credential store skip its recovery follow-up when there's nothing to recover, which is almost always
	return !!brownieRead()
}

function brownieApply({action, envelope}) {//execute a response's command; private like brownieRead above, with fetchWorker its only caller
	checkAction(action)//validate the command before touching storage, so a protocol mistake stays loud on every platform
	if (action == 'BrownieSet.') {//store the complete replacement the server sealed
		checkText(envelope)
		try { if (defined(typeof localStorage)) localStorage.setItem('brownie', envelope) } catch (e) {}//no localStorage off the page; on it, blocked site data throws on any touch and a full quota throws on set--drop the command, and flows at this browser don't survive refresh
	} else if (action == 'BrownieDelete.') {//nothing in flight anymore
		try { if (defined(typeof localStorage)) localStorage.removeItem('brownie') } catch (e) {}//the same platform boundary as the set above
	} else { toss('action', {action}) }//our own server speaks this protocol, so an unrecognized command is our own bug
}

export async function openBrownie({envelope, browserHash}) {//open an arriving brownie envelope into its letter of notes, or false when none arrived--the pair to sealBrownie below
	if (!envelope) return false//no brownie sent, the common case; no letter, and the response will say nothing
	let letter
	try {
		letter = await openEnvelope('Brownie.', envelope, {skipExpirationCheck: true})//decrypting proves the letter is authentic, stayed secret, and wasn't tampered with; the note expirations checked below are what govern the contents
	} catch (e) { letter = {} }//an envelope that won't open--corruption, tampering, or sealed by an older shape of our own protocol; arrive empty, which the response turns into BrownieDelete., cleaning this browser up in one request
	if (!(isText(letter.browserHash) && sameText(letter.browserHash, browserHash))) letter.notes = []//wipe the notes unless the sealed browserHash matches the request's; isText guards sameText, which tosses over a blank
	letter.notes = Array.isArray(letter.notes) ? letter.notes.filter(n => isInt1(n?.expiration) && Now() <= n.expiration) : []//every note must carry its own expiration, a positive integer epoch still in the future; expired and malformed notes are discarded here, so request code only ever sees live ones
	return letter
}
export async function sealBrownie({letter, browserHash, arrived}) {//seal a request's brownie letter back up, returning the command that tells the page what to keep: BrownieSet. with the replacement envelope, BrownieDelete. when the notes are gone, or undefined for no command--undefined rather than false, because assigning it to response.brownie leaves the serialized response without the field at all, which is the protocol's silence
	if (!letter) return//no brownie arrived and no request code created one; the response will say nothing, and the page will leave its storage alone
	if (letter.notes.length == 0) return {action: 'BrownieDelete.'}//nothing in flight; the page clears what it holds. An explicit command, never inferred from silence--and decided before the unchanged check below, so a letter that arrived empty, like junk that wouldn't open, still gets cleaned up
	if (arrived && makeText(letter.notes) == arrived) return//request code carried the letter and left it exactly as it arrived, so the response says nothing--most requests during a flow are unrelated to it, and a stale replacement from one of them, landing late, would clobber state the page stored after this request departed
	letter.browserHash = browserHash//stamp the browser binding fresh from the request's cookie, for openBrownie's comparison next time
	let expiration = Math.max(...letter.notes.map(n => n.expiration))//sealEnvelope wants a duration, so give it the letter's true horizon, the latest note; enforcement stays per note at open
	let envelope = await sealEnvelope('Brownie.', expiration - Now(), letter)
	return {action: 'BrownieSet.', envelope}
}

//request code's vocabulary for the letter: find, drop, set, and add notes, always scoped by owner, so one user's flow can never touch a housemate's note
function brownieCheck(note) {//the tripwires every note write trips, so a malformed note fails on the line that made it, not at the distant seal: a note names its type, a positive integer expiration, and its owner--requiring an owner means ownerless sign-up notes arrive as a deliberate relaxation later, not an accident now
	checkAction(note.type); checkInt1(note.expiration); checkTag(note.userTag)
}
export function brownieGet(letter, type, userTag) {//the note of this type owned by this user, or undefined--for singleton types like totp enrollment
	checkAction(type); checkTag(userTag)
	return letter.notes.find(n => n.type == type && n.userTag == userTag)
}
export function brownieGetAll(letter, type, userTag) {//all of this user's notes of this type, in the order they were added--for multiplicity types like otp challenges, several live at once
	checkAction(type); checkTag(userTag)
	return letter.notes.filter(n => n.type == type && n.userTag == userTag)
}
export function brownieRemove(letter, type, userTag) {//remove this user's notes of this type; idempotent, because a stale tab can drop what's already gone
	checkAction(type); checkTag(userTag)
	letter.notes = letter.notes.filter(n => !(n.type == type && n.userTag == userTag))
}
export function brownieSet(letter, note) {//put this note in the letter, replacing this user's previous note of the same type--one in flight per type per owner
	brownieCheck(note)//before the drop, so a malformed note tosses without having removed its predecessor
	brownieRemove(letter, note.type, note.userTag)
	letter.notes.push(note)
}
export function brownieAdd(letter, note) {//add this note alongside this user's others of the same type, for flows where several ride at once; note-level identity beyond type and owner, like a challenge's tag, is the flow's own domain
	brownieCheck(note)
	letter.notes.push(note)
}
test(() => {//the helpers above, walked with two housemates sharing one letter
	let alice = Tag(), bob = Tag()
	let letter = {notes: []}

	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: alice, secret: 's1'})
	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: bob, secret: 's2'})//housemates' notes coexist
	ok(letter.notes.length == 2)
	ok(brownieGet(letter, 'Totp.', alice).secret == 's1')//find answers each owner their own
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2')

	brownieSet(letter, {type: 'Totp.', expiration: Now() + Time.minute, userTag: alice, secret: 's3'})//set replaces the same owner's note of the same type
	ok(letter.notes.length == 2)
	ok(brownieGet(letter, 'Totp.', alice).secret == 's3')

	brownieRemove(letter, 'Totp.', alice)
	ok(!brownieGet(letter, 'Totp.', alice))//hers is gone
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2')//his rides on
	brownieRemove(letter, 'Totp.', alice)//dropping again is a harmless no-op
	ok(letter.notes.length == 1)

	//multiplicity types use add and the plural find: alice holds two email challenges at once, beside her housemate's phone challenge
	brownieAdd(letter, {type: 'Email.', expiration: Now() + Time.minute, userTag: alice, tag: 't1'})
	brownieAdd(letter, {type: 'Email.', expiration: Now() + Time.minute, userTag: alice, tag: 't2'})
	brownieAdd(letter, {type: 'Phone.', expiration: Now() + Time.minute, userTag: bob, tag: 't3'})
	ok(brownieGetAll(letter, 'Email.', alice).length == 2)//both of hers, in the order she added them
	ok(brownieGetAll(letter, 'Email.', alice)[0].tag == 't1')
	ok(brownieGetAll(letter, 'Email.', bob).length == 0)//none of his are email
	ok(brownieGetAll(letter, 'Phone.', bob).length == 1)

	let tossed
	tossed = false; try { brownieSet(letter, {type: 'Totp.', userTag: bob}) } catch (e) { tossed = true }
	ok(tossed)//a note without its positive integer expiration is refused at the write
	ok(brownieGet(letter, 'Totp.', bob).secret == 's2')//and set validates before it drops, so the malformed replacement didn't remove his good note
	tossed = false; try { brownieAdd(letter, {type: 'Email.', userTag: alice, tag: 't4'}) } catch (e) { tossed = true }
	ok(tossed)//add trips the same wires
})












/*
very brief notes about logging:

do use console log and console error, they go to local terminal, amazon cloudwatch, and maybe later cloudflare, too

log sinks include:
-icarus textarea
-node write file
-browser inspector
-bash command line
-amazon dashboard
-cloudflare dashboard
-datadog

types of logs include:
-temporary for development, DEBUG, dog()
-unusual to investigate, ALERT, logAlert()
-record of transaction, AUDIT, logAudit()

parts of a complete log:
-type, like DEBUG, ALERT, AUDIT
-tag, so you know if it's a different log or the same log twice
-tick, so you know when it happened, machine and human readable here also, please
-cloud true or not
-environment detection and tags
-title, one or just a few words
-longer message, composed message that describes easily
-human readable watch, like from look()
-machine complete watch, like from makeText()'s wrapped stringify
-size of all that before you send it to datadog, so you know if this is going to impact your bill

log exceptions at the top of the call stack, not at the bottom
so, not in toss(), but rather around door

general checks
[]everywhere you call console log and console error directly, shouldn't they go through this system?
general questions
[]what do you do with a caught exception after logging to datadog has failed?
future expeditions
[]errors on the page, how do they get to datadog? through a fetch to api, i guess, but then they're not trusted? what's the right nuxt way to deal with these?
*/

/*
november, check then remove this duplicate essay about logging:

copying here, an essay you wrote about loggin'

i want to use datadog for a variety of purposes. for instance, here are four:
(1 "robin") high frequency performance analysis: logs of different named attempts, their duration, and success, failure, or timeout. there could be a lot of these (many per second). also, the app will need to query them, to find out what's working quickly and reliably, and get percentiles over recent time periods
(2 "audit") verbose documentation of third party api performance: here, the logs will be longer, and contain json of objects that go perhaps several references deep. with this use case, there's no querying--this is for archival, only. later on, if an api is misbehaving, developers may go into datadog to look at this record to try to determine the cause
(3 "alert") important and immediate information for developers: let's say a truly exceptional exception occurs, like code that we wrote that's part of our app throws, in a way that should be impossible. this third category of logs (top level uncaught exceptions) needs to be extremely verbose, separate from the other two types, and immediately for the attention of the development team
(4 "debug") current development in deployed environment: when coding, a developer might use console.log to see some variables they're watching in code as it runs. then, when deployed, it can be useful to also see those kinds of logs. on the next push, these log statements might be removed. and, these logs are meant to be throwaway--they won't be saved, and they won't be consistent
*/

//       _                 _   _                   _             
//   ___| | ___  _   _  __| | | | ___   __ _  __ _(_)_ __   __ _ 
//  / __| |/ _ \| | | |/ _` | | |/ _ \ / _` |/ _` | | '_ \ / _` |
// | (__| | (_) | |_| | (_| | | | (_) | (_| | (_| | | | | | (_| |
//  \___|_|\___/ \__,_|\__,_| |_|\___/ \__, |\__, |_|_| |_|\__, |
//                                     |___/ |___/         |___/ 
/*
... to begin, a brief essay about logs and logging. ahem... .....
.................................................................
... log('note', s1, o2) .........................................
.................................................................
log is our wrapper on console.log, which adds the time and works with icarus
use with look() to see into objects with types, values, and structure
when you're done with code, log calls should already be removed
.................................................................
... dog('note', s1, o2) ........................... [DEBUG] .....
.................................................................
dog is like log, but it goes to datadog, too
also just for development, this is if you want to see what code is doing that's deployed
in datadog, dog logs are tagged debug
.................................................................
... logAudit('title', {w1, w2}) ................... [AUDIT] .....
.................................................................
we want to keep an audit trail of every use of every third-party api
for instance, did we try to send this email? charge this credit card? how did the api respond?
audit logs get saved in datadog both from local and cloud deployed code, because the use of the api was real
.................................................................
... logAlert('title', {e, w1, w2}) ................ [ALERT] .....
.................................................................
in every entrypoint where your code starts running, have a try block that catches and sends to alert
this means that a mistake you didn't intend, a truly exceptional circumstance, has otherwise gone uncaught
in deployed cloud code only, alert logs to to datadog; from there they should wake up the fellow on pager duty!
.................................................................
... ROBIN .......................................................
.................................................................
not here but related is the round robin system of api use
functions will record duration and success of higher level user tasks, like entering a code in a text message
robin won't use datadog, but rather two tables in postgres
.................................................................
... RUM .........................................................
.................................................................
so all that's great, but is the real experience of real users on the site fast?
for that, we'll incorporate real user monitoring, probably datadog's product, which is separate from logs
the run script on client side pages communicates with their back end, and makes nice charts for us to review
.................................................................
... the end .....................................................
*/
export function dog(...a)                 { keepPromise(awaitDog(...a))                 }//fire and forget forms
export function logAudit(headline, watch) { keepPromise(awaitLogAudit(headline, watch)) }
export function logAlert(headline, watch) { keepPromise(awaitLogAlert(headline, watch)) }
export async function awaitDog(...a) {//await async forms
	let {s, l} = await prepareLog('debug', 'type:debug', 'DEBUG', '↓', a)
	console.log(isCloud() ? s : l)//always also log to standard out
	if (decryptedServerSecrets()) await sendLog(s)//page code can't log to datadog because we don't have secrets
}
export async function awaitLogAudit(headline, watch) {
	let {s, l} = await prepareLog('info', 'type:audit', 'AUDIT', headline, watch)
	console.log(isCloud() ? s : l)
	if (decryptedServerSecrets()) await sendLog(s)//keep an audit trail of every use of third party apis, running both cloud *and* local
}
export async function awaitLogAlert(headline, watch) {
	let {s, l} = await prepareLog('error', 'type:alert', 'ALERT', headline, watch)
	console.error(isCloud() ? s : l)
	if (decryptedServerSecrets() && isCloud()) await sendLog(s)//only log to datadog if from deployed code
}
async function prepareLog(status, type, label, headline, watch) {
	let sticker = stickerParts()//find out what, where, and when we're running, also makes a tag for this sticker check right now
	let d = {//this is the object we'll log to datadog

		//datadog required
		ddsource: sticker.where,//the source of the log
		service: sticker.where,//the name of the service that created the log, setting the same but this field is required
		message: '',//description of what happened; very visible in dashboard; required, we'll fill in below

		//datadog reccomended
		//not sending: hostname: k.where,//hostname where the log came from; not required and additionally redundant
		status: status,//the severity level of what happened, like "debug", "info", "warn", "error", "critical"
		tags: [type, 'where:'+sticker.where, 'what:'+sticker.sealedText+sticker.hashText],//set tags to categorize and filter logs, array of "key:value" strings

		//and then add our custom stuff
		tag: sticker.tag,//tag this log entry so if you see it two places you know it's the same one, not a second identical one
		when: sayStamp(sticker.now),//human readable time local to reader, not computer; the tick number is also logged, in sticker.nowTick
		sticker: sticker,//put the whole sticker in here, which includes the complete code hash, the tags we found to sense what environment this is, and the tick count now as we're preparing the log object
		watch: {}//message (datadog required) and watch (our custom property) are the two important ones we fill in below
	}

	//set the watch object, and compose the message
	if (headline != '↓') headline = `"${headline}"`//put quotes around a headline
	d.watch = watch//machine parsable; human readable is later lines of message using look() below
	d.message = `${sayStamp(sticker.now)} [${label}] ${headline} ${sticker.where}.${sticker.sealedText}.${sticker.hashText} ${sticker.tag} ‹SIZE›\n${look(watch)}`

	//prepare the body
	let b, s, size, m, l
	b = [d]//prepare the body b, our fetch will send one log to datadog; we could send two at once like [d1, d2]
	s = makeText(b)//prepare the body, stringified, s; deal with error objects, circular references, and methods
	s = redactBeforeLogging(s)//mark out secrets; won't change the length, won't mess up the stringified format for datadog's parse
	size = s.length//byte size of body, this is how datadog bills us
	s = s.replace(        '‹SIZE›', `‹${size}›`)//insert the length in the first line of the message
	m = d.message.replace('‹SIZE›', `‹${size}›`)
	l = m+' ➜ 🐶'//just for local output while developing, format onto multiple lines and end with an emoji
	return {s, l}//return stringified s, and readable for local development l, forms
}
async function sendLog(s) {
	let task = {name: 'fetch datadog'}
	let t = Now()
	try {
		task.response = await fetchProvider({url: Key('datadog endpoint, public'), options: {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'DD-API-KEY': Key('datadog api key, secret')
			},
			body: s,//$fetch/ofetch see this JSON string and won't double stringify it
		}})
	} catch (e) { task.error = e }
	task.duration = Now() - t//the try block protects our code from the unpredictable behavior of this third-party API we're calling with fetch provider
}















//  _                        _   _ _      
// | |_ _   _ _ __ _ __  ___| |_(_) | ___ 
// | __| | | | '__| '_ \/ __| __| | |/ _ \
// | |_| |_| | |  | | | \__ \ |_| | |  __/
//  \__|\__,_|_|  |_| |_|___/\__|_|_|\___|
//                                        

export function useTurnstileHere() {
	return isCloud()//it's hard to test turnstile locally as it's looking for deployed ips and hostnames
}

//used in app.vue to get the turnstile script on the whole site, just in case we need to use it
export function addTurnstileHeadScript(head) {
	if (!useTurnstileHere()) return
	if (!head.script) head.script = []
	head.script.push({
		//from https://developers.cloudflare.com/turnstile/get-started/#add-the-turnstile-widget-to-your-site
		src: 'https://challenges.cloudflare.com/turnstile/v0/api.js',
		async: true,//tell the browser: you can download this script while you're parsing the HTML,
		defer: true,//but don't run the script until you've finished fully paring the HTML
	})
}//cloudflare's official documentation says to load turnstile in a script tag this way; there is no npm module, and cloudflare warns proxying or caching the script will break things. old fashioned, but intentional and correct as of 2025dec

//used by trusted code in a worker for a nuxt api handler, to validate a turnstile token submitted with form data from an untrusted user
export async function checkTurnstileToken(token, ip) {
	if (!useTurnstileHere()) return
	check({String: [token, ip]})//not Text: cloudflare made the token and reported the ip, so their exact form isn't ours to judge
	if (token.trim() == '' || ip.trim() == '') toss('type', {token, ip})//refuse only a blank, which cloudflare could never pass

	//turn this true and deploy to demonstrate turnstile protection
	if (false) token = 'Extra'+token//add some extra stuff at the start of the token to mess it up

	let task = {name: 'check turnstile'}
	try {

		let body = new FormData()
		body.append('secret',   Key('turnstile, secret'))
		body.append('response', token)
		body.append('remoteip', ip)

		task.response = await fetchProvider({url: Key('turnstile url, public'), options: {method: 'POST', body}})

	} catch (e) { task.error = e }
	if (!task.response?.success || !task.response?.hostname) {
		logAudit('turnstile', {token, ip, task})//for third party messaging APIs, we audit success and failure; here just failure
		toss('turnstile challenge failed', {token, ip, task})
	}
}


















//            _     _       
//  _ __ ___ | |__ (_)_ __  
// | '__/ _ \| '_ \| | '_ \ 
// | | | (_) | |_) | | | | |
// |_|  \___/|_.__/|_|_| |_|
//                         

/*
robin will do two pretty cool things:
(1) if an external api breaks, even silently, robin will notice and immediately stop using it
(2) while several comparable apis are working, robin will know which one lets users complete tasks the fastest
and it does this not on simulated use, but rather watching real users' real interactions

the design is simple:
-the table schema is generalized so code can track a new resource and provider just by mentioning it
-p50 and p95 are calculated by postgres directly, so server code doesn't need to do that
-short term and full history tables allow for both moment to moment awareness, and a full historical record


*/































//      _       _        _                    
//   __| | __ _| |_ __ _| |__   __ _ ___  ___ 
//  / _` |/ _` | __/ _` | '_ \ / _` / __|/ _ \
// | (_| | (_| | || (_| | |_) | (_| \__ \  __/
//  \__,_|\__,_|\__\__,_|_.__/ \__,_|___/\___|
//                                            

let _supabase//Supabase client connected to real cloud database; used in all environments except grid tests
let _testDatabase//in simulation mode, runDatabaseTests in grid.js builds PGlite and the supafake adapter, and parks the package here

let _sql = []//SQL schema statements collected by SQL(); grid.js reads them with sqlList() to build matching PGlite tables
export function SQL(s) { _sql.push(s) }
export function sqlList() { return _sql }
export function setTestDatabase(o) { _testDatabase = o }

export async function getDatabase() {
	if (isInSimulationMode()) {//running in local Node, $ yarn test has entered simulation mode to run grid tests
		if (!_testDatabase) toss('state')//runDatabaseTests in grid.js registers the test database before any grid test runs
		return _testDatabase
	} else {//every other environment and runtime, including local development and deployed production
		if (!_supabase) {//first call in this mode, setup supabase
			_supabase = createClient(Key('supabase real1, url'), Key('supabase real1, secret'))
		}
		return {context: 'Real.', database: _supabase}
	}
}

//                                                                          
//   __ _ _   _  ___ _ __ _   _    ___ ___  _ __ ___  _ __ ___   ___  _ __  
//  / _` | | | |/ _ \ '__| | | |  / __/ _ \| '_ ` _ \| '_ ` _ \ / _ \| '_ \ 
// | (_| | |_| |  __/ |  | |_| | | (_| (_) | | | | | | | | | | | (_) | | | |
//  \__, |\__,_|\___|_|   \__, |  \___\___/|_| |_| |_|_| |_| |_|\___/|_| |_|
//     |_|                |___/                                             

//count how many rows have cellFind under titleFind
export async function queryCountRows({table, titleFind, cellFind}) {
	checkQueryTitle(table); checkQueryCell(titleFind, cellFind)
	const {database} = await getDatabase()
	let {data, count, error} = (await database
		.from(table)
		.select(titleFind, {count: 'exact'})//count exact matches based on titleFind
		.eq(titleFind, cellFind)//filter rows to those with the cellFind value
	)
	if (error) toss('supabase', {error})
	return count
}
//how many rows table has
export async function queryCountAllRows({table}) {
	checkQueryTitle(table)
	const {database} = await getDatabase()
	let {data, count, error} = (await database
		.from(table)
		.select('*', {count: 'exact'})//exact count of all rows
	)
	if (error) toss('supabase', {error})
	return count
}

//get the most recent row with cell under title
export async function queryTop({table, title, cell}) {
	checkQueryTitle(table); checkQueryCell(title, cell)
	const {database} = await getDatabase()
	let {data, error} = (await database
		.from(table)
		.select('*')
		.eq(title, cell)
		.order('row_tick', {ascending: false})
		.limit(1)
	)
	if (error) toss('supabase', {error})
	return data[0]//data is an array with one element, or empty if none found
}

//apply the given cells to a query as equality filters; queryGet, queryUpdate, and queryDelete share this so every helper speaks identical filters
//a plain-object value holds json path filters on that column, named like every other cell by its own column title: some_json: {city: 'Akron'} filters some_json->>city
//level2 alone spells the path--callers pass bare property names, PostgREST single-quotes the key when it renders SQL, and supafake in grid renders that same spelling for PGlite
function applyQueryCells(query, cells) {
	for (let [title, cell] of Object.entries(cells)) {
		if (isPlain(cell)) {
			for (let [key, value] of Object.entries(cell)) query = query.eq(`${title}->>${key}`, value)
		} else {
			query = query.eq(title, cell)
		}
	}
	return query
}

//get all the rows matching the given column values
export async function queryGet(table, cells, options) {//cells is like {title1: 'cell1', title2: 'cell2', ...}; a plain-object value like json: {provider} filters properties inside that json column
	checkQueryTitle(table); checkQueryCells(cells)
	const {database} = await getDatabase()
	let query = applyQueryCells(database.from(table).select('*'), cells)
	if (options?.since) { checkInt0(options.since); query = query.gte('row_tick', options.since) }//optionally filter by time
	let {data, error} = await query.order('row_tick', {ascending: false})//send it to supabase
	if (error) toss('supabase', {error})
	return data
}
//get rows where below title the cell matches any of an array of search values
export async function queryGetAny({table, title, cells, since}) {//cells is like [cell1, cell2, ...]
	checkQueryTitle(table); checkQueryTitle(title); if (!cells.length) toss('query', {table, title})
	cells.forEach(cell => checkQueryCell(title, cell))
	const {database} = await getDatabase()
	let query = database.from(table).select('*').in(title, cells)
	if (since) { checkInt0(since); query = query.gte('row_tick', since) }
	let {data, error} = await query.order('row_tick', {ascending: false})
	if (error) toss('supabase', {error})
	return data
}

//add the given cells to a new row in table, this adds row_tag and row_tick for you
export async function queryAddRow({table, row}) {
	await queryAddRows({table, rows: [row]})
}
//add multiple rows at once like [{title1_text: "cell1", title2_text: "cell2", ...}, {...}, ...]
export async function queryAddRows({table, rows}) {
	checkQueryTitle(table); checkQueryFillRows(rows)
	const {database} = await getDatabase()
	let {data, error} = (await database
		.from(table)
		.insert(rows)//order of properties in each row object in the rows array doesn't matter
	)
	if (error) toss('supabase', {error})
}

//edit the rows where finds, writing every cell in set into each of them; the two are named so a caller can't swap them
//returns the rows as they stand after the edit, an empty array when nothing matched; a json cell in set replaces the column whole, it never merges
export async function queryUpdate(table, {where, set}) {//where filters the same way queryGet's cells do, json paths included; set is like {title1: 'cell1', title2: 'cell2', ...}
	checkQueryTitle(table); if (!isPlain(where) || !isPlain(set)) toss('use', {table, where, set})//a call in the old positional shape fails here, by name, rather than deeper down
	checkQueryCells(where); checkQueryRow(set)
	if (!Object.keys(where).length || !Object.keys(set).length) toss('query', {table, where, set})//no filter would edit every row in the table, and nothing to set would edit nothing; either is a confused caller
	for (let title of ['row_tag', 'row_tick']) if (title in set) toss('query', {table, set})//a row's identity and its clock are never edited
	const {database} = await getDatabase()
	let query = applyQueryCells(database.from(table).update(set), where)
	let {data, error} = await query.select()
	if (error) toss('supabase', {error})
	return data
}

//delete the rows matching the given column values: a row's absence is the answer
export async function queryDelete(table, cells) {//cells filters the same way queryGet's does, json paths included, so a caller that hid by these cells deletes by the same ones
	checkQueryTitle(table); checkQueryCells(cells)
	if (!Object.keys(cells).length) toss('query', {table, cells})//no filter would empty the table, which no caller means
	const {database} = await getDatabase()
	let {error} = await applyQueryCells(database.from(table).delete(), cells)
	if (error) toss('supabase', {error})
}

//                                                    _       _ _             _ 
//   __ _ _   _  ___ _ __ _   _   ___ _ __   ___  ___(_) __ _| (_)_______  __| |
//  / _` | | | |/ _ \ '__| | | | / __| '_ \ / _ \/ __| |/ _` | | |_  / _ \/ _` |
// | (_| | |_| |  __/ |  | |_| | \__ \ |_) |  __/ (__| | (_| | | |/ /  __/ (_| |
//  \__, |\__,_|\___|_|   \__, | |___/ .__/ \___|\___|_|\__,_|_|_/___\___|\__,_|
//     |_|                |___/      |_|                                        

//count how many rows with cell under title were added since the given tick count
export async function queryCountSince({table, title, cell, since}) {
	checkQueryTitle(table); checkQueryCell(title, cell); checkInt0(since)
	const {database} = await getDatabase()
	let {data, count, error} = (await database
		.from(table)
		.select('', {count: 'exact', head: true})//select blank, exact, head to count rows without getting row data
		.eq(title, cell)//with the given cell value
		.gte('row_tick', since)//recorded on or since the given starting time
	)
	if (error) toss('supabase', {error})
	return count
}

//add the row unless a unique index on the table already holds one that matches it, like ledger7 holding one Hit. per browser per hour
//PostgREST's on_conflict takes a column list and no predicate, so nothing postgrest-js offers can name a partial unique index; a plain insert that lets the index raise 23505 is the one mechanism that reaches it from this stack, and it's one round trip with no race, because the index decides inside the same statement
export async function queryAddRowIfHashUnique({table, row}) {
	checkQueryTitle(table); checkQueryFillRows([row])
	const {database} = await getDatabase()
	let {error} = await database.from(table).insert(row)
	if (error && error.code != '23505') toss('supabase', {error})//23505 is the index refusing a duplicate, the quiet answer this helper exists for; anything else is a real failure
}

//get the most recent row with title1: cell1 and title2: a number greater than cell2GreaterThan, like 1 or 2 fine if you pass in 0
export async function queryTopEqualGreater({table, title1, cell1, title2, cell2GreaterThan}) {
	checkQueryTitle(table); checkQueryCell(title1, cell1); checkQueryCell(title2, cell2GreaterThan)
	const {database} = await getDatabase()
	let {data, error} = (await database
		.from(table)
		.select('*')//retrieve the matching rows
		.eq(title1, cell1)//have cell1 under title1
		.gt(title2, cell2GreaterThan)//and under title2, a cell with a value greater than the given value
		.order('row_tick', {ascending: false})//most recent first
		.limit(1)//just one row
	)
	if (error) toss('supabase', {error})
	return data[0]//returns the row, or undefined if no row
}

//get recent rows since the given tick count where title1 == cell1 and title2's cell is greater than the given integer
export async function queryTopSinceMatchGreater({table, since, title1, cell1, title2, cell2GreaterThan}) {
	checkQueryTitle(table); checkInt0(since); checkQueryCell(title1, cell1); checkQueryCell(title2, cell2GreaterThan)
	const {database} = await getDatabase()
	let {data, error} = (await database
		.from(table)
		.select('*')
		.eq(title1, cell1)//matching cell
		.gte('row_tick', since)//recent
		.gt(title2, cell2GreaterThan)
		.order('row_tick', {ascending: false})//most recent first
	)
	if (error) toss('supabase', {error})
	return data.length ? data : false//return an array of 1+ matching rows, or false, rather than an empty array
}

//                                     _               _    
//   __ _ _   _  ___ _ __ _   _    ___| |__   ___  ___| | __
//  / _` | | | |/ _ \ '__| | | |  / __| '_ \ / _ \/ __| |/ /
// | (_| | |_| |  __/ |  | |_| | | (__| | | |  __/ (__|   < 
//  \__, |\__,_|\___|_|   \__, |  \___|_| |_|\___|\___|_|\_\
//     |_|                |___/                             

function checkQueryFillRows(rows) {
	let t = Now()//set a single timestamp for the group of rows we're adding
	rows.forEach(row => {//fill in any missing defaults for the margin columns
		if (!row.row_tag)  row.row_tag = Tag()
		if (!row.row_tick) row.row_tick = t
	})
	rows.forEach(row => checkQueryRow(row))
}

function checkQueryTitle(title) {//make sure the given title looks ok as a table name or column title
	if (!isQueryTitle(title)) toss('check title', {title})
}
function checkQueryRow(row) {//check a row like {"name_text": "bob", "hits": 789}
	for (let [title, cell] of Object.entries(row)) checkQueryCell(title, cell)
}
function checkQueryCells(cells) {//check filter cells for the helpers that take them, where a plain-object value holds json path filters
	for (let [title, cell] of Object.entries(cells)) {
		if (isPlain(cell)) {
			checkQueryTitle(title)//a path filter names its column the same way every other cell does
			if (!Object.keys(cell).length) toss('query', {title, cell})//an empty object filters nothing, so a caller passing one is confused
			for (let [key, value] of Object.entries(cell)) { checkQueryPathKey(key); checkText(value) }//path filters compare the text ->> extracts, never blank, because an absent key is the blank
		} else {
			checkQueryCell(title, cell)
		}
	}
}
function checkQueryPathKey(key) { if (!isQueryPathKey(key)) toss('check path', {key}) }
function isQueryPathKey(key) {//a path key is a bare word in javascript property style, like provider or browserHash
	return typeof key == 'string' && key.length > 0 && key.length <= 63 && /^[A-Za-z][A-Za-z0-9]*$/.test(key)
}
test(() => {
	ok(isQueryPathKey('provider'))
	ok(isQueryPathKey('browserHash'))
	ok(!isQueryPathKey('some_json'))//underscores are for column titles, never path keys
	ok(!isQueryPathKey('4score'))//must start with a letter
	ok(!isQueryPathKey(''))
})
function checkQueryCell(title, cell){//in a column with the given title, check the value in a cell
	if (!isQueryTitle(title)) toss('check title', {title, cell})
	let type = _type(title)
	if      (type == 'tag')  checkTag(cell)
	else if (type == 'hash') checkHash(cell)
	else if (type == 'text') checkString(cell)//text in a cell can be blank
	else if (type == 'json') checkPlain(cell)//a json cell is exactly a plain object of plain data, which core knows how to recognize
	else                     checkInt(cell)//a cell with no type suffix holds an integer, and negative ones are fine here, unlike a count
}
function _type(s) {//from a column title like "name_type", clip out "type"
	let i = s.lastIndexOf('_')
	return i == -1 ? s : s.slice(i + 1)//return whole thing if not found
}

//this simple and nearby function keeps us safe from making a bad query
function isQueryTitle(s) {//table names and column titles are like "some_name_text"
	return (
		typeof s == 'string' && s.length > 0 && s.length <= 63 &&//PostgreSQL table and column names must fit in 63 bytes
		/^[a-z](?:[a-z0-9_]*[a-z0-9])?$/.test(s))//lowercase, can have numerals but not start with one, can have underscores but not start or end with one
}
test(() => {
	checkQueryRow({
		'name_text': 'bob',
		'optional_text': '',
		'count': 7,
		'some_tag': 'yz5OjTi1aeD4YnEM47gUD',
		'some_hash': 'VNTDBXDMLKBBT7YICWOHGYE2DKIM7HND55KNAMXXFOWUYAK6CXJQ',
		'preference': -1,
		'settings_json': {sound: true, volume: 7},
	})
})
test(() => {
	checkQueryCell('browser_tag', '5WWs2JIIZQZ6UFJj2bHH2')
	checkQueryCell('password_hash', '2KJNI2IKXJPFHUGIUZRAB4AN7WD4OJUY7OWUGGYB3CQ75AD4MBNQ')
	checkQueryCell('name_text', 'bob')//because column title ends "_text" cell value must be a string
	checkQueryCell('name_text', '')//blank is ok
	checkQueryCell('count', 7)//without a type suffix in the title, the cell must hold an integer
	checkQueryCell('geography_json', {country: 'US'})//because column title ends "_json" cell value must be a plain object
	checkQueryCell('json', {})//a column can be titled just json, the way a column can be titled just hash; blank is the empty object
})
test(() => {
	ok(_type('name_text') == 'text')
	ok(_type('other') == 'other')
	ok(_type('longer_name_hash') == 'hash')
	ok(_type('browser_json') == 'json')
	ok(_type('json') == 'json')//no underscore returns the whole title, which is how bare json and bare hash columns resolve
})
test(() => {

	//table names and column titles are like "name" or "some_longer_name"
	ok(isQueryTitle('name'))
	ok(isQueryTitle('some_longer_name'))
	//titles can't be blank, or have spaces or even uppercase letters, by our convention
	ok(!isQueryTitle(''))
	ok(!isQueryTitle('has space'))
	ok(!isQueryTitle('Title_Case'))
	//underscores are fine
	ok(isQueryTitle('a'))
	ok(isQueryTitle('a_b'))
	ok(isQueryTitle('a__b'))
	//except not at the start or end
	ok(!isQueryTitle('_'))
	ok(!isQueryTitle('a_'))
	ok(!isQueryTitle('_b'))
	//digits are fine, but not at the start
	ok(isQueryTitle('name2_text'))
	ok(isQueryTitle('a2'))
	ok(!isQueryTitle('2b'))
	ok(!isQueryTitle('2'))
})

