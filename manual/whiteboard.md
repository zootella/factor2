# whiteboard

This is our whiteboard, like the one in a meeting room: we keep notes here in the style of our chat, where they don't scroll off the top of the screen, we change it constantly, and we usually erase it at the end of the session so the next one finds it clean.

## This session: tooling for the repository as a whole

The tools that serve the whole repository are here from cold3 and working: sem, wrap, diffy, the wash commands, the vault and xray. What remains is the README's section on them, and the loose ends below.

## ReadmeTooling

The README gets a section called Tooling, about the tools for the repository as a whole: sem, wrap, diffy, xray, the wash commands, the formatter and the linter, the early warning system for portability, and the `side` folder, where more workspaces sit beside the main ones like side dishes beside the meal. It leaves out the build scripts, which belong to the application and its frameworks and get described where they live. Its part on the wash commands says that the developer alone runs them.

## Loose ends

Small things we noticed along the way and left:

- The vault holds keys that nothing in factor2 asks for, from parts of cold3 that haven't come over, like the OAuth providers.
- The Lambda build names cold3's entry in AWS Secrets Manager. factor2 needs an entry of its own before its first deploy.
- `vault.env` carries no find word for the vault, and its notes may still use names from before the renames, like seal. Only the developer edits that file.
- xray audits tracers, and only one value inside the vault wears one. It could also read the vault and confirm that no secret value itself appears in any other file, which would catch a decrypted secret built into a bundle. We haven't decided whether to build that.
- xray can't see inside the Lambda zip, and prints the command for a person to stream it through the search. It could do that itself when the zip is on disk.
- `net23/build.js` and `net23/size.js` delete a few things with `fs.remove` from fs-extra. We haven't tested that call against a stray file appearing mid-delete, the way we tested Node's own `rm`.
- Some lists that choose files carry no find word, since they may not be the same kind of list: the tests Vitest includes, in `vitest.config.js` and in `side/portable`, and the workspaces in `pnpm-workspace.yaml`.
- `sem.yaml` has modules with no note yet, and notes from cold3 that speak of things factor2 doesn't have.
