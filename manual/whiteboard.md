# whiteboard

This is our whiteboard, like the one in a meeting room: we keep notes here in the style of our chat, where they don't scroll off the top of the screen, we change it constantly, and we usually erase it at the end of the session so the next one finds it clean.

## This session: tooling for the repository as a whole

We're bringing over the tools that serve the whole repository and live at the root. They aren't part of every turn of the dev loop, and they're at hand when a question comes up that one of them answers. cold3 had each of them for itself alone, and now that factor2 stands beside it, we look at each one more generally as it comes over. For each: copy it unchanged and commit, then make it work here and review the diff.

The items below are in the order we plan to take them. We burn each one down as it lands.

## Seal

`seal.js` is at the root and has not run in factor2. It hashes the repository's files into `wrapper.txt` and writes `icarus/wrapper.js`, and the tests print a diskette in ASCII art with a percentage, from `sayFloppy`. The developer wants to look at seal as a whole, and at the diskette and its percentage in particular.

What we know before starting: `icarus/wrapper.js` here is the one cold3 sealed, so the tests print cold3's name and hash. factor2 has no `wrapper.txt` yet. `seal.js` leaves `grid.js` out of its count of code a person reads, by name, and that file is `grid.test.js` now, beside other test files it knows nothing of. seal holds ignore patterns of its own, one for which files it hashes and lists, and one for how it counts them.

## WrapperToRoot

`wrapper.js` sits inside `icarus`, and the developer wanted it at the root beside `wrapper.txt`. In cold3 something stood in the way, perhaps hot module replacement or how Nuxt resolved a local path, and the developer accepted the place it has rather than find the cause. We see whether it can move to the root here. If a good reason keeps it in `icarus`, we learn the reason and write it where the file is.

## Diffy

`diffy` is a shell alias on this computer for `./diffy.py`, and cold3 has `diffy.py` at its root, tracked in git. factor2 has none. The developer wants to look at it and at its defaults, and it's a small one.

## Vault

The secrets system came over from cold3 with icarus and is here already: the code that drives it is in `icarus/level0.js` and `icarus/level2.js`, `seal.js` calls into it, and `.env.keys` sits at the root, where the `.gitignore` keeps it out of git, which matters more than anything else about it. It has no formal name yet; the code and notes call it secrets and keys in different places. The developer names it *vault*, so that the word means this system and nothing else.

What vault gives us: secrets kept secure and in one place, and a layer between our secrets and each vendor, so no provider's own secrets feature holds them.

First we confirm that it's all here and works. Then the name goes into the code and the notes.

## KeysToToml

`.env.keys` is in a format the developer made up, and icarus holds the code that parses it. We look at whether it could be TOML, so a standard parser reads it and icarus doesn't have to. This one is an exploration: the developer may look at what it would take and decide the format we have is working well and stays.

## Xray

`xray.js` is in cold3 and hasn't come over. It's written, and it either never ran or ran without anyone studying what it printed, so it hasn't had its opening. It examines a build from outside, as a third party's audit would, and confirms that a secret value is or isn't present at each place in each build pipeline.

factor2 has one pipeline today, the Lambda build in `net23`. We bring xray in now because more are coming, perhaps more than cold3 had: Nuxt, TanStack Start, maybe others side by side. xray is how we check that vault holds across all of them.

## Wash

cold3's root has `pnpm wash`, which deletes everything installed and built, and `pnpm upgrade-wash`, which runs wash and deletes the lockfiles too, so the next install resolves every version fresh. sem's essay points at `upgrade-wash` as the action for one of its flags. Both lists name the folders of cold3's own frameworks, so they depend on what's in play. We bring them in now, before factor2 has a framework, and each list grows as a framework arrives.

## IgnorePatterns

Lists of files to skip or delete live in several places: the `.gitignore`; seal's two; the wash commands, which are lists of what to delete; the excludes in `dprint.json` and the linter's ignore patterns. sem has none we know of. As the session goes, we keep count of where these lists are.

We don't plan to centralize them or build anything that feeds one from another. The aim is disclosure: the README says where the lists are and why each is its own, so a reader knows we see them and chose this.

## ReadmeTooling

The README gets a section called Tooling, about the tools for the repository as a whole: sem, seal, diffy, xray, the wash commands, the formatter and the linter, the early warning system for portability, and the `side` folder, where more workspaces sit beside the main ones like side dishes beside the meal. It leaves out the build scripts, which belong to the application and its frameworks and get described where they live. It also carries the note on ignore patterns.

We write each tool's part as that tool lands, so the section is complete when the list above is empty.
