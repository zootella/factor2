# size

How much script a page downloads, and how large each worker and Lambda function is. This is a stub: it says what we know and what we mean to watch, and it grows when a site exists to measure.

## What we watch for

An outlier. Among sizes that are all small, a difference of a few kilobytes changes nothing a person feels or that we pay for, and we don't choose by it. A worker of a quarter megabyte, compressed, starts and answers as quickly as one half that size for our purposes. What we look for is the bundle that is several times larger than it should be, since that one usually carries something it doesn't need.

## The framework is not where size comes from

The framework shopping sprintdoc measured each candidate's starter page and its counter. One candidate was an outlier, several times the others on every measure, and we set it aside, with its size among the reasons. The candidates that remain differ by amounts that don't matter. So size no longer separates them, and we keep recording it only to notice if that changes.

## Where size will come from

From what we add, and from how we organize it. cold3 shows this.

- **Heavy modules for one feature.** The wallet modules are large, and a page that never touches a wallet shouldn't download them.
- **A library imported everywhere.** icarus is in every bundle. Its validators for things like email addresses and card numbers bring sizable modules with them, and wherever icarus goes, they go, unless the bundler can tell they aren't used.
- **Tree shaking.** A bundler leaves out code nothing calls, and how we write our imports and exports decides how well it can. The move of icarus to topic files, which `start2.md` describes, is partly for this: a page or a function that imports one topic should get that topic and no more.
- **The first load.** The script a stranger downloads to read one post should be small. Everything else can arrive when a page that uses it does.

## To do when a site exists

- Measure the first load of a public page, and of the home page a signed-in person sees.
- Read what each bundle holds, with a tool that shows it by module, and look for the largest thing that doesn't belong.
- Check the same for each worker and each Lambda function. The portability briefing tells of a bundle that carried what it shouldn't.
