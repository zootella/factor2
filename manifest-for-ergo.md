# Manifest for ergo

What is left of icarus's switch to ergo. cold3 wrote this file as it shaped icarus for the switch, listing every function the switch touches, and factor2 burns it down as the switch lands. Every function ergo replaces now comes from ergo, and the ones ergo never took simply stay in icarus. What remains are the functions that stay here under their own names and call ergo inside.

## The mark

- 🎁 **wrap.** The function stays in icarus under its own name, so nothing that calls it changes, and ergo is used inside it. Its body is a thin layer over something ergo has. For some that is true already, and the function only needs its mark taken off. For others the body gets shorter, down to a line or three, and the words say what it will call. Once a wrap is that thin, it may not be worth keeping as a function: its callers can call ergo's directly, and the wrap can go. That is a choice to make one function at a time.

The same mark sits in a comment above each function in icarus's code.

## icarus/core.js

🎁 `passwordStrength`: says in one of four words, Weak, Fair, Strong, or Very Strong, what `passwordBits` counts. It stays in icarus, since where each word begins is this application's choice. Its body already is a call to `passwordBits`, so it works unchanged when that comes from ergo.

🎁 `passwordCycles`: times the user's own device to choose how many cycles of PBKDF2 to use, so nothing about its answer can be pinned. It stays in icarus, since the cycle is this application's unit. Today each lap times icarus's own private PBKDF2. Once `passwordHash` is ergo's, a lap becomes one call to that at a single cycle, and the private PBKDF2 has no caller left and goes.

🎁 `encryptSymmetric`: a convenience around `encryptData` and `decryptData` that holds the key and also encrypts an object, by printing it as JSON first. It stays in icarus, because it is about JSON. Its body already is calls to those two, so it works unchanged when they come from ergo.

## icarus/level0.js

🎁 `sayDate`: a tick as text like `2024sep09`, in UTC. It stays in icarus. Today it is built on JavaScript's own date and `month_names`. ergo's `sayTick` writes the same text from the template `YYYYmmmDD`, which we confirmed on sample dates, so its body becomes that one call.

🎁 `sayStamp`: a tick as text like `Fri04:09p39.470s`, in the local time the wrapper holds, and `(not yet)` for a tick of zero, for the front of a log line. It stays in icarus. Today it is built on JavaScript's own date. ergo's `sayTick` is a different function, which writes a tick in UTC in whatever shape a template describes. Ours was once named `sayTick` too, and took a name of its own so the two can never be confused. ergo's template `Dddhh12:mmass.ttts` writes our shape exactly, which we confirmed on sample ticks, so its body becomes two lines: the answer for zero, and that one call on the tick shifted by the local offset.

🎁 `tickToDay`: a day as text like `2025apr11`. It stays in icarus, and its body becomes ergo's `sayTick` with the template `YYYYmmmD`, which we confirmed on sample dates.
