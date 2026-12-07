
//  _   _            _                            _ _ _                          
// | |_| |__   ___  (_) ___ __ _ _ __ _   _ ___  | (_) |__  _ __ __ _ _ __ _   _ 
// | __| '_ \ / _ \ | |/ __/ _` | '__| | | / __| | | | '_ \| '__/ _` | '__| | | |
// | |_| | | |  __/ | | (_| (_| | |  | |_| \__ \ | | | |_) | | | (_| | |  | |_| |
//  \__|_| |_|\___| |_|\___\__,_|_|   \__,_|___/ |_|_|_.__/|_|  \__,_|_|   \__, |
//                                                                         |___/ 

/*
ttd december2024, rename from library to level
each level rests on lower levels

level3 - (application) application logic
level2 - (services) more application specific environment and service functions
level1 - (modules) plus helpful node modules that run anywhere
level0 - (script) just javascript that runs anywhere

so convert to base62 is level 0, script
make a random tag is level 1, module
so read a row from the database is level 2, service
sign a user in is level 3, application
*/



/*
bundling all this together here means you can move a function from one file to another,
change where it is here,
but then all the code above, which just gets it from icarus, doesn't need to change
*/

/*
when coding, the axiom is to
factor everything away from vue files and api handlers, down here, to this icarus library
that way, those framework specific files stay short enough to fit on one screen
multiple front end components and api handlers can use the same library code
exactly the same code runs on the client (to provide keystroke-by-keytroke feedback to the user) and the server (where its validation can be trusted)
and because it's the same:
you know it will act the same
changes to it affect its behavior everywhere it could run (a long list: lambda, worker, ssr, page running on client)


code that must be vendor-specific, like doorWorker and doorLambda, still factor down into the library
here, side-by-side, ctrl+f and select term to highlight show differences and commonalities

switching providers is something to plan for
new team members getting up to speed, faster on a smaller codebase
imagine a switch from vue in nuxt to react in next.js: instead of changing lengthy .vue files, most of the code is already down in the library
imagine a switch from supabase to neon: a thin layer abstracts this away
imagine a switch from cloudflare pages and amazon lambda to virtual instances
also, round robin enables multiple providers, and switches in run-time: these will become pluggable
send email and texts through amazon and twilio
*/

/*
within the library, factor everything to the lowest level where it fits
reasons for this include:
you can see how much code is maximually portable--depending on the fewest outside modules and platforms
you only use more modules and services when necessary

modern javascript platform only: ESM, run by Node 20, a current Chromium V8 worker, or a common consumer's web browser

could be run in
local debug | deployed to production public in the cloud
x
front end client page | back end server api endpoint
x
(if deployed server) cloudflare worker | amazon lambda
x
(if page) ssr | client browser

so, the library code is isomorphic, but modern
exactly the same code runs on the client and the server
on the client, it's there to give instant, keystroke by keystroke feedback to the user
on the server, it's there to validate, be trusted, we can be certain that it hasn't been tampered with

not in icarus are:
any code that uses any node modules that were written intending to be run on a server by node
such as: twilio, sharp
those are in persephone
so, icarus can't use persephone, but persephone can use icarus
and, persephone can use tiny tests, and defines more tests that only run in lambda
*/

//ttd march2025 ^ clean that up into a single tight essay about levels and isomorphic




//      _          _       _                              
//  ___| |__  _ __(_)_ __ | | ____      ___ __ __ _ _ __  
// / __| '_ \| '__| | '_ \| |/ /\ \ /\ / / '__/ _` | '_ \ 
// \__ \ | | | |  | | | | |   <  \ V  V /| | | (_| | |_) |
// |___/_| |_|_|  |_|_| |_|_|\_\  \_/\_/ |_|  \__,_| .__/ 
//                                                 |_|    
/*
details of this shrinkwrapped version of the code
*/
export {

wrapper

} from './wrapper.js'

//  _                _ _____ 
// | | _____   _____| |___ / 
// | |/ _ \ \ / / _ \ | |_ \ 
// | |  __/\ V /  __/ |___) |
// |_|\___| \_/ \___|_|____/ 
//                           
/*
*/
export {

vhsSign,
otpConstants, walletConstants,

/* level 3 query */

settingReadInt, settingRead, settingWrite,
ledgerAdd, ledgerAddMany, recordDelay, recordHit,

trailRecent, trailCount, trailGet, trailGetAny, trailAdd, trailAddMany,

credentialPasswordGet, credentialPasswordSet, credentialPasswordRemove, credentialPasswordVerify,
credentialTotpGet, credentialTotpSet, credentialTotpRemove, credentialTotpVerify,
credentialTotpEnroll1, credentialTotpEnroll2, credentialTotpClear,
credentialBrowserGet, credentialBrowserSet, credentialBrowserRemove,
credentialNameGet, credentialNameCheck, credentialNameSet, credentialNameRemove,
credentialWalletGet, credentialWalletHolder, credentialWalletRefusal, credentialWalletSet, credentialWalletRemove,
credentialWalletProve1, credentialWalletProve2,
credentialOauthChallenge, credentialOauthCancel, credentialOauthParse, credentialOauthSet, credentialOauthRemove, credentialOauthGet,
oauthProviders,
credentialOtpSend, credentialOtpEnter, credentialOtpGet, credentialOtpRemove,
credentialCloseAccount,
credentialGet, credentialSet,

} from './level3.js'

//  _                _ ____  
// | | _____   _____| |___ \ 
// | |/ _ \ \ / / _ \ | __) |
// | |  __/\ V /  __/ |/ __/ 
// |_|\___| \_/ \___|_|_____|
//                           
/*
functions that use parts of the larger application and environment
*/
export {

Sticker, stickerParts, isLocal, isCloud,
Key, decryptKeys,
doorWorker, doorLambda, doorWorkerLite, getDoor,
checkForwardedSecure, checkOriginOmittedOrValid, checkOriginOmitted, checkOriginValid,
headerCount, headerGet, headerGetOne,
keepPromise, awaitDoorPromises,
dog, logAudit, logAlert,
awaitDog, awaitLogAudit, awaitLogAlert,
useTurnstileHere, addTurnstileHeadScript, checkTurnstileToken,
sayFloppy, runTestsSticker,

fetchWorker, fetchLambda, fetchProvider,
brownieHeld, brownieGet, brownieGetAll, brownieRemove, brownieSet, brownieAdd,
originApex, originDomain, lambda23,
sealEnvelope, openEnvelope,
composeCookieName, composeCookieValue, parseCookieValue,

/* level 2 query */
SQL, getDatabase,

//query snippet
queryCountRows, queryCountAllRows,

//query common
queryTop,
queryGet,
queryGetAny,
queryAddRow,
queryAddRows,
queryUpdate,
queryDelete,

//query specialized
queryCountSince,
queryAddRowIfHashUnique,
queryTopEqualGreater,
queryTopSinceMatchGreater,

} from './level2.js'

//  _                _ _ 
// | | _____   _____| / |
// | |/ _ \ \ / / _ \ | |
// | |  __/\ V /  __/ | |
// |_|\___| \_/ \___|_|_|
//                       
/*
functions that use module imports
*/
export {

qrcodeDynamicImport, uppyDynamicImport, viemDynamicImport, wagmiDynamicImport,
nodeDynamicImport, fuzzDynamicImport, pgliteDynamicImport,
prefix39,

middleDot, thinSpace,
Limit, cropToLimit,
trimLines, trimLine,

bundleValid,
checkName,
validateName,

validateTitle, validatePost,
check,
checkAction, checkActions,
checkEmail, validateEmail, validateEmailOrPhone,
checkPhone, validatePhone,
checkCard, validateCard,
checkDate, validateDate, getPageOffsetMinutes, ageDate,
checkWallet, validateWallet,

browserIsBesideAppStore, getBrowserGraphics,

generatePosts, postDatabase,

indexRecords, addRecords, mergeRecords,

} from './level1.js'

//  _                _  ___  
// | | _____   _____| |/ _ \ 
// | |/ _ \ \ / / _ \ | | | |
// | |  __/\ V /  __/ | |_| |
// |_|\___| \_/ \___|_|\___/ 
//                           
/*
helpful javascript functions with no module imports
*/
export {

noop,
Now, sayDate, sayStamp,
test, ok, runTests,
toss,
log, addLogSink, logTo,
sameObject, sameArray,
enterSimulationMode, isInSimulationMode, ageNow,

toBoolean, toStringOrBlank,

cutRandomWords,

tickToDay, dayToTick,
sayTimePage, sayWhenPage, sayWhenFeed,

parseKeyFile, parseKeyBlock, lookupKey, listAllKeyValues,
sequentialShared, sequentialSeparate,

sameIgnoringCase, sameIgnoringTrailingSlash,
roundDown,
sample1,
isExpired,
commas,
anyIncludeAny,

} from './level0.js'

/*
demoted to become npm's @zootella/core: simple ergonomic cipherpunk primitives widely and wiledly useful
*/
export {

inSeconds,
safefill,

checkSizeStartEnd,

checkTagOrBlank, isTagOrBlank,
randomBetweenLight,
hashObject, random32,
passwordStrength, passwordCycles, password_iterations_per_cycle,
encryptSymmetric,
rsaEncrypt, rsaDecrypt,

fraction, exponent, int, big,
defined, given,
squareEncode, squareDecode, checkSquare,
correctLength,
say, look,
makePlain, makeObject, makeText, checkPlain, isPlain,

sayPlural, sayHugeInteger, sayNumber4,

liveBox,

} from './core.js'

/*
simple helper functions icarus takes from ergo, the library beneath it, and passes along under the same names
*/
export {

Size, Time, month_names,
tickToText, textToTick,
cut, cutLast, cutAfterLast,
deindent,

Bin, Data,
base62ToInt, intToBase62, dataToQuoted, quotedToData,
Outline, textToOutline, dataToOutline,

tag_length, Tag, checkTag, isTag,
randomBetween, prefix_alphabet, otpPrefix, otpGenerate,
hash_size, hash_length, checkHash, isHash, sha256, hashText,
passwordBits, passwordHash,
encryptData, decryptData,
hmacSha1, hmacSha256,
curveMakeSigningKeys, curveSign, curveVerify, curveMakeAgreementKeys, curveDerive,
totp_constants, checkTotpSecret, isTotpSecret, checkTotpCode, isTotpCode,
totpEnroll, totpIdentifier, totpValidate, totpGenerate,
checkSameText, sameText,

saySize4,
hash_protocol, hashFile, hashStream,

checkString, isString, checkText, isText,
checkInt, isInt, checkInt0, isInt0, checkInt1, isInt1,
intToText, textToInt,
checkNumerals, isNumerals, takeNumerals,
mulberryData,

} from '@zootella/ergo'
