# whiteboard

This is our whiteboard, like the one in a meeting room: we keep notes here in the style of our chat, where they don't scroll off the top of the screen, we change it constantly, and we usually erase it at the end of the session so the next one finds it clean.

## This session: tooling for the repository as a whole

We're bringing over the tools that serve the whole repository and live at the root. They aren't part of every turn of the dev loop, and they're at hand when a question comes up that one of them answers. cold3 had each of them for itself alone, and now that factor2 stands beside it, we look at each one more generally as it comes over. For each: copy it unchanged and commit, then make it work here and review the diff.

The items below are what remains, in the order we plan to take them.

## Vault

*Vault* is the name of the secrets system, and the word means this system and nothing else. The vault is the file `.env.vault` at the root, which holds every key the application defines, public and secret, and which the `.gitignore` keeps out of git. `pnpm wrap` packs it into `icarus/wrapper.js` as `vaultPublic`, encoded, and `vaultSecret`, encrypted with the one key that lives outside the repository, `ACCESS_K10_SECRET`. Code reads a key with `Key()`. A key is still a key: the vault is where the keys are kept.

What vault gives us: secrets kept secure and in one place, and a layer between our secrets and each vendor, so no provider's own secrets feature holds them.

The audit found it all here and working. Still to look at: the vault holds keys for parts of cold3 that haven't come over, like the OAuth providers, and the Lambda build names cold3's entry in AWS Secrets Manager.

## KeysToToml

`.env.vault` is in a format the developer made up, and icarus holds the code that parses it, `parseVault` and `parseVaultBlock`. We look at whether it could be TOML, so a standard parser reads it and icarus doesn't have to. This one is an exploration: the developer may look at what it would take and decide the format we have is working well and stays.

## Xray

`xray.js` is in cold3 and hasn't come over. It's written, and it either never ran or ran without anyone studying what it printed, so it hasn't had its opening. It examines a build from outside, as a third party's audit would, and confirms that a secret value is or isn't present at each place in each build pipeline.

factor2 has one pipeline today, the Lambda build in `net23`. We bring xray in now because more are coming, perhaps more than cold3 had: Nuxt, TanStack Start, maybe others side by side. xray is how we check that vault holds across all of them.

## ReadmeTooling

The README gets a section called Tooling, about the tools for the repository as a whole: sem, wrap, diffy, xray, the wash commands, the formatter and the linter, the early warning system for portability, and the `side` folder, where more workspaces sit beside the main ones like side dishes beside the meal. It leaves out the build scripts, which belong to the application and its frameworks and get described where they live. Its part on the wash commands says that the developer alone runs them.

sem, wrap, diffy and the wash commands are here and working, so their parts can be written now. xray's waits for xray.

## Loose ends

Small things we noticed along the way and left:

- `net23/build.js` and `net23/size.js` delete a few things with `fs.remove` from fs-extra. We haven't tested that call against a stray file appearing mid-delete, the way we tested Node's own `rm`.
- `dprint check` lists `icarus/level2.js` as unformatted, in a stretch of blank lines above a heading, and `pnpm format` would change it.
- Some lists that choose files carry no find word, since they may not be the same kind of list: the tests Vitest includes, in `vitest.config.js` and in `side/portable`, and the workspaces in `pnpm-workspace.yaml`.
- `sem.yaml` has modules with no note yet, and notes from cold3 that speak of things factor2 doesn't have.
