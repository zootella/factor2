# session

We read through the style guide together, one section at a time. The developer reads a section and names the bookmark, Claude reads the same section, and we adjust what needs adjusting.

Three upstreams come into alignment:

- The style guide as it came from cold3.
- The decisions we make in this chat, which Claude edits into the guide as we go.
- The formatter and the linter.

Once they agree, we change the code in icarus to match. Some changes are large: almost every comment gets a capital first letter, probably by a one-off script. The formatter already formats the code, and now the code follows the guide too.

Then, for the first time, we look at the linter's warnings and work them down toward few or none. Zero isn't required, but where the linter complains by category or a great deal, we reconcile.
