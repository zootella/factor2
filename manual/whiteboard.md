# whiteboard

This is our whiteboard, like the one in a meeting room: we keep notes here in the style of our chat, where they don't scroll off the top of the screen, we change it constantly, and we usually erase it at the end of the session so the next one finds it clean.

## This session: tooling for the repository as a whole

We're bringing over the tools that serve the whole repository and live at the root. They aren't part of every turn of the dev loop, and they're at hand when a question comes up that one of them answers. cold3 had each of them for itself alone, and now that factor2 stands beside it, we look at each one more generally as it comes over. For each: copy it unchanged and commit, then make it work here and review the diff.

The items below are what remains, in the order we plan to take them.

## Vault

*Vault* is the name of the secrets system, and the word means this system and nothing else. The vault is the file `vault.env` at the root, which holds every key the application defines, public and secret, and which the `.gitignore` keeps out of git. `pnpm wrap` packs it into `icarus/wrapper.js` as `vaultPublic`, encoded, and `vaultSecret`, encrypted with the one key that lives outside the repository, `ACCESS_K10_SECRET`. Code reads a key with `Key()`. A key is still a key: the vault is where the keys are kept.

What vault gives us: secrets kept secure and in one place, and a layer between our secrets and each vendor, so no provider's own secrets feature holds them.

The audit found it all here and working, xray confirms where each traced value is, and a search for the vault's find word tours its places. Still to look at: the vault holds keys for parts of cold3 that haven't come over, like the OAuth providers; the Lambda build names cold3's entry in AWS Secrets Manager; and the notes inside `vault.env`, which only the developer edits, could carry the find word too.

## ReadmeTooling

The README gets a section called Tooling, about the tools for the repository as a whole: sem, wrap, diffy, xray, the wash commands, the formatter and the linter, the early warning system for portability, and the `side` folder, where more workspaces sit beside the main ones like side dishes beside the meal. It leaves out the build scripts, which belong to the application and its frameworks and get described where they live. Its part on the wash commands says that the developer alone runs them.

sem, wrap, diffy, xray and the wash commands are here and working, so the section can be written now.

## Loose ends

Small things we noticed along the way and left:

- `net23/build.js` and `net23/size.js` delete a few things with `fs.remove` from fs-extra. We haven't tested that call against a stray file appearing mid-delete, the way we tested Node's own `rm`.
- Some lists that choose files carry no find word, since they may not be the same kind of list: the tests Vitest includes, in `vitest.config.js` and in `side/portable`, and the workspaces in `pnpm-workspace.yaml`.
- `sem.yaml` has modules with no note yet, and notes from cold3 that speak of things factor2 doesn't have.
