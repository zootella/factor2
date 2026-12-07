# Manifest for ergo

What is left of icarus's switch to ergo. cold3 wrote this file as it shaped icarus for the switch, listing every function the switch touches, and factor2 burns it down as the switch lands. The functions ergo replaces outright are switched and gone from this file, and so are the ones ergo never took, which simply stay in icarus. What remains are the functions where ergo's version differs from ours, and the ones that stay here and call ergo inside.

## The marks

Every function still listed carries a mark. The same mark sits in a comment above the function in icarus's code, and the two always agree.

- 🆗 **ok.** ergo's is different, but not in a way that mattered to any call path in cold3. The words after the mark say what differs, and then why it doesn't matter: no caller reaches it, or the one that does is unharmed. The switch is a change of import: icarus's own copy and its tests go.
- 🎁 **wrap.** The function stays in icarus under its own name, so nothing that calls it changes, and ergo is used inside it. Its body is a thin layer over something ergo has. For some that is true today, and the body simply starts calling ergo's. For others the body gets shorter, down to a line or three, and the words say what it will call. Once a wrap is that thin, it may not be worth keeping as a function: its callers can call ergo's directly, and the wrap can go. That is a choice to make one function at a time.

A 🆗 was earned by listing every call to the function across cold3, so it holds while those calls stay as they are; a new call is a reason to read the line again. We check each one against the code here and against ergo before acting on it. ergo's `icarus-migration.md` holds the differences that run through many functions, like how each side fails and what counts as whitespace.

How to read the rest. Each section is one file in icarus, lowest level first, and follows the order of the file, keeping a family of functions together. A function ergo has sits on a line of its own in a fenced block: its mark, the function as icarus's code declares it, and the words of the mark in the code. Prose below a block adds what those few words can't. 🎁 is a paragraph.

## icarus/core.js

core.js imports no npm package. Its cryptography is all Web Crypto.

```js
🆗 export function cut(s, t)//ergo's takes a tag that is or has whitespace; every call here passes a literal tag with none
🆗 export function cutLast(s, t)//ergo's takes a tag that is or has whitespace; every call here passes a literal tag with none
🆗 export function cut2(s, t1, t2)//ergo's takes tags that are or have whitespace; every call here passes literal tags with none
🆗 export function cutAfterLast(s, tag)//ergo's takes a tag that is or has whitespace; every call here passes a literal tag with none
🆗 export function Bin(capacity)//ergo's can be empty, and has no clipView, clipCopy, or hash; what stays here calls only add and data, on a Bin of a fixed size
🆗 export function Data(p)//ergo's can be empty, and has no view or hash method; nothing that stays in icarus leans on any of the three
```

`Bin` and `Data` differ in more ways than their lines hold. ergo's `Data` reads text that begins with a byte order mark, fills a random request of any size, and takes the array when handed both an array and a buffer. What a method was is one line in ergo: `d.hash()` is `await sha256(d)`, and a Bin's clips are its `data()`'s. The functions that stay in icarus already call it that way, and the ones still using `view` and `hash` here, like `otpPrefix`, are ones ergo replaces.

```js
🆗 export function randomBetween(minimum, maximum)//ergo's checks its arguments and draws without bias; callers pass whole numbers in order, and an even draw harms nothing
```

A whole number in a range, from the platform's cryptographic source. `sameText` leans on it. Its answer is random, so a test can only confirm the answer lands in the range. ergo's refuses a minimum or maximum that isn't an integer, and a maximum below the minimum, where ours answers something anyway.

```js
🆗 export async function otpPrefix(s, alphabet)//ergo judges text by its own trim, which differs at two characters; both calls here pass a tag
```

`otpPrefix` is the letter shown beside a code so a person can match a message to the box asking for it. It reads its letter from the first four bytes of the tag's hash, choosing from `prefix_alphabet`, 21 capitals that don't look like numerals. ergo's also counts an alphabet in whole characters, where ours counts code units, which matters only for an alphabet with a character outside the basic plane, like an emoji.

```js
🆗 export function checkSameText(s1, s2)//ergo judges a blank by its own trim, which differs at two characters; a secret that is only one of them is refused either way
🆗 export function sameText(s1, s2)//ergo judges a blank by its own trim, which differs at two characters; a secret that is only one of them is refused either way
```

Compares two secrets in time that doesn't depend on where they differ. It refuses a blank on either side, so two missing values can never compare as the same, and it does not use strict text, because a space at either end of a secret is content.

The two characters are U+FEFF, which ergo's `trim` keeps and JavaScript's takes off, and U+0085, the other way around. ergo's `checkSameText` also keeps both secrets out of its error.

```js
🆗 export async function hashText(s)//ergo's also answers for blank text; every call here passes text that was checked or built not to be blank
```

🎁 `passwordStrength`: says in one of four words, Weak, Fair, Strong, or Very Strong, what `passwordBits` counts. It stays in icarus, since where each word begins is this application's choice. Its body already is a call to `passwordBits`, so it works unchanged when that comes from ergo.

🎁 `passwordCycles`: times the user's own device to choose how many cycles of PBKDF2 to use, so nothing about its answer can be pinned. It stays in icarus, since the cycle is this application's unit. Today each lap times icarus's own private PBKDF2. Once `passwordHash` is ergo's, a lap becomes one call to that at a single cycle, and the private PBKDF2 has no caller left and goes.

```js
🆗 export async function passwordHash({passwordText, iterations, saltData})//ergo judges a blank password by its own trim, which differs at two characters nobody types as a whole password
```

PBKDF2 over SHA-256, for a number of iterations the caller gives. Before the iterations it hashes the password once with SHA-256, so the input to PBKDF2 is always the same length. The password's text goes to bytes in Normalization Form C, so the same characters typed two ways still match. It returns the hash as a Data, and the caller writes it in whatever encoding it keeps hashes in.

It takes iterations on both sides, and gives the same bytes. The two differ only for a password that is nothing but U+FEFF or U+0085, which one side refuses as blank and the other hashes.

🎁 `encryptSymmetric`: a convenience around `encryptData` and `decryptData` that holds the key and also encrypts an object, by printing it as JSON first. It stays in icarus, because it is about JSON. Its body already is calls to those two, so it works unchanged when they come from ergo.

```js
🆗 export async function totpEnroll({brand, account, secret, label})//ergo judges the brand and account by its own trim, which differs at two characters; ours are the site's domain and a user's name
🆗 export async function totpValidate({secret, code, now})//ergo's also refuses a time at the end of the year 9999 and past it; every call here passes a clock or a test's time
🆗 export async function totpGenerate({secret, now})//ergo's requires the time; every call here passes it
```

RFC 6238. `totpGenerate` and `totpValidate` take the time as a parameter, and icarus's own test pins `totpGenerate` to the RFC's Appendix B vectors. `totpEnroll` draws a random secret when it isn't handed one and composes the `otpauth://` address authenticator apps scan. Neither side's `totpValidate` remembers a code it accepted. The standard says a code works once, and that rule is the caller's: in icarus, `credentialTotpVerify` in level3 keeps it.

More on where this family differs:

- `totpEnroll` requires a brand, an account, and a 20 byte secret when one is given, on both sides. They differ only where the text check does, for a brand or account with one of the two whitespace characters at an end.
- `totpValidate` requires the time on both sides, and answers the same for any code, text or not. They differ only in the last half minute of the year 9999 and after, which ergo's refuses.
- `totpGenerate` gives the same codes. The two part ways only past the year 6053, since ergo writes the count of periods across all 8 bytes the standard gives it and ours writes the low 4.

```js
🆗 async function hashCashMine({now, pepper = hash_cash_pepper, size = hash_cash_nonce_size, difficulty = hash_cash_difficulty, quantity = hash_cash_quantity})//ergo's times the work by the real clock, where ours follows the simulated one; nothing here calls it
🆗 async function hashCashValidate({ticket, now, spent, pepper = hash_cash_pepper, size = hash_cash_nonce_size, difficulty = hash_cash_difficulty, quantity = hash_cash_quantity, expiration = hash_cash_expiration})//ergo's answers false for a negative number in a ticket, where ours throws, and takes an expiration of zero; nothing here calls it
```

Hash cash: proof of work after the Hashcash scheme. One side spends time mining a ticket, and the other checks it quickly. These two are private in core.js and nothing in the application calls them. The user wanted them in ergo for that reason rather than despite it: icarus wrote this and may never need it, and ergo is the home for primitives like it. In ergo they are public, and so is the mining for a given nonce, as `hashCashSolve`.

- A ticket is a bucket of puzzles rather than one, so the time a page spends mining varies much less. The essay above the functions gives the reasoning and cites the write-up it follows. The defaults are 20 puzzles of 14 bits each, which the user chose: about four or five seconds on a recent phone, few enough to fit in a handful, and each puzzle still real work.
- The pepper, the nonce's size, the difficulty, the quantity, and how long a ticket lasts are parameters, with the same defaults on both sides.
- The caller holds the set of spent tickets and passes it in. Validating looks for a ticket's nonce there and leaves it there only when the ticket is good.
- The mining is split from the drawing. `hashCashMine` draws a random nonce and times the work. A private function beneath it, `_hashCashSolve`, does the work as a function of its inputs, taking the smallest solution to each puzzle, so the same nonce always mines the same ticket. icarus's test pins one whole ticket that way.

Three private functions come with these in icarus: `_hashCashSolve`, `_hashCashWins`, which answers whether one solution wins one puzzle, and `countLeadingZeros`.

A ticket is text: the pepper, the nonce in base 62, the time, the difficulty, the quantity, and then each solution, all separated by periods. Each puzzle hashes those first five parts, then the puzzle's number, then its solution.

```js
🆗 export function deindent(words, ...fields)//ergo trims the end of each line by Unicode's whitespace list; our templates hold neither of the two characters where that differs
```

```js
🆗 export function Outline(name, value)//ergo's differs in about a dozen ways, listed in its migration notes; nothing here calls it
🆗 export function textToOutline(s)//ergo's reader has size limits and stricter rules; nothing here calls it
🆗 export function dataToOutline(d)//ergo's reader has size limits and stricter rules; nothing here calls it
🆗 export function dataToQuoted(nullOrData)//ergo's takes only a Data, where ours takes null; nothing here calls it but our own outline
🆗 export function quotedToData(s)//ergo's answers an empty Data, where ours answers null; nothing here calls it but our own outline
```

`Outline` differs the most. ergo's keeps the names and the shapes, and its migration notes give the differences one by one under their own heading: the readers check what they're handed and have size limits, a value is always a Data, the writers sort a copy rather than the outline, the binary reader refuses contents out of order, and more. Beneath icarus's outline, `spanEncode` and `spanDecode` are private. ergo's are public: `spanEncode` answers a Data, and `spanDecode` reads from one.

```js
🆗 export function saySize4(n)//ergo's says 1 byte, and refuses a negative or a fraction; callers pass whole sizes, and the wording shows only in logs
🆗 export async function hashFile({file, size, protocol = hash_protocol})//ergo's times itself by the real clock, where ours follows the simulated one; outside our tests the two are the same clock
🆗 export async function hashStream({stream, size, protocol = hash_protocol, onProgress, signal})//ergo's reports progress once for each read, not once for each piece; no call here asks for progress
```

A size said in four digits or fewer, and the Fuji hashes, which hash a huge file on the server and the page alike. `hashFile` and `hashStream` give the same hashes on both sides. ergo's `hashStream` also checks the abort signal before each read and before the final hashes, where ours checks before hashing each piece.

## icarus/level0.js

🎁 `sayDate`: a tick as text like `2024sep09`, in UTC. It stays in icarus. Today it is built on JavaScript's own date and `month_names`. ergo's `sayTick` writes the same text from the template `YYYYmmmDD`, which we confirmed on sample dates, so its body becomes that one call.

🎁 `sayStamp`: a tick as text like `Fri04:09p39.470s`, in the local time the wrapper holds, and `(not yet)` for a tick of zero, for the front of a log line. It stays in icarus. Today it is built on JavaScript's own date. ergo's `sayTick` is a different function, which writes a tick in UTC in whatever shape a template describes. Ours was once named `sayTick` too, and took a name of its own so the two can never be confused. ergo's template `Dddhh12:mmass.ttts` writes our shape exactly, which we confirmed on sample ticks, so its body becomes two lines: the answer for zero, and that one call on the tick shifted by the local offset.

```js
🆗 export function checkText(s)//ergo trims by Unicode's list, which differs at two characters; our own values hold neither, and a person's text ending in one is malformed
🆗 export function isText(s)//ergo trims by Unicode's list, which differs at two characters; our own values hold neither, and a person's text ending in one is malformed
```

The fundamental checks. Text is strict on both sides: a string that isn't blank and that trimming leaves unchanged. The two characters are U+FEFF, which ergo's `trim` keeps and JavaScript's takes off, and U+0085, the other way around.

```js
🆗 export function intToText(i, m = 0)//ergo's takes no minimum; no call here leans on ours, since dayToTick checks its own numbers and the hit counter is never negative
🆗 export function textToInt(s, m = 0)//ergo's takes no minimum; no call here leans on ours, since dayToTick checks its own numbers and the hit counter is never negative
```

An integer to text and back, with a round trip check. icarus's take a minimum, which defaults to zero, so `textToInt('-5')` throws here. In ergo an integer is any whole number in the safe range, negative ones included.

```js
🆗 export function mulberryData({seed, size})//ergo's bytes differ past about 19 megabytes; that reaches only a switched-off test's six pinned hashes of larger files
```

The Mulberry32 generator, which makes repeatable random-looking data from a seed. icarus uses it to make test files of any size that are the same on every run. The two refuse the same seeds and sizes, and give the same bytes up to about 19 megabytes. Past that they part ways, since ergo wraps the seed at 32 bits as it steps, as the generator does in every other language, and ours lets it grow. Both stay repeatable and random-looking at every size, which is all a test file needs. The one thing the difference reaches is a switched-off test in core.js that pins the hashes of six files larger than that, made with ours; run after the switch, those six lines would want their hashes printed again.

🎁 `tickToDay`: a day as text like `2025apr11`. It stays in icarus, and its body becomes ergo's `sayTick` with the template `YYYYmmmD`, which we confirmed on sample dates.

## icarus/level1.js

This is where icarus first imports npm packages, and ergo has one function from it.

```js
🆗 function isLuhn(s)//ergo's answers false for text that isn't numerals, where ours throws; its one caller passes only numerals
```

The Luhn checksum on a card number. Private in level1, inside the card validation, and pure. Public in ergo.
