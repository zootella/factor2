# techniques

Ways of working in this repository that aren't matters of style: each one solves a problem the code keeps running into, and says how we solve it here.

## Find words

Some concerns can't live in one place. How an error travels from where it's thrown to where staff read about it, or which files a tool hashes, deletes or skips: to understand one of these whole, a reader has to see several stretches of code that work closely together and sit in different files, different workspaces, even different languages. Explaining one to a teammate is a tour, from this file to that one, and then to where the next thing runs.

A find word lets the code give that tour itself. At each place that belongs to the concern, a comment carries a marker: the word `FindWord`, a space, and the name of the list this place is on. The rest of the line says what this place does among the others. With a made-up list named for teapots, a line in JavaScript reads:

```js
// FindWord TeapotExample: the kettle's own handler, which catches what the stove throws and passes it on to the cup
```

To take the tour, search for the marker. `git grep "FindWord TeapotExample"` prints every place on that list, each with its own line of explanation, and reads only the files git tracks, so nothing installed or built gets in the way. `git grep -ho "FindWord [A-Za-z]*" | sort | uniq -c` prints every list there is and how many places each has. A reader who meets a marker cold and wonders what it means searches for `FindWord` alone, and arrives here. The search lists the places in the order of their files' names, which is no order to read them in, so where one place holds an essay on the whole concern, its line says it is the overview, and a reader starts there.

The marker always has those parts in that order. `FindWord` comes first, spelled the same everywhere, and tells a reader that this place is tagged onto a list. The list's name follows, in PascalCase like `FindWord` itself, so no ordinary sentence contains either word and a search finds markers and nothing else. Name a list for the concern it gathers, in words we'd say aloud when we talk about it. The marker goes in a comment, so it works in any file that can hold one, whatever the language.

A marker belongs to the code beside it. Add one when a new place joins a concern, in the same change that adds the place. When the code goes, its marker goes with it, and when a file moves or takes a new name, the marker moves along untouched. So the list is never written down anywhere and never needs upkeep: the search is the list, and it is correct every time it runs. That also makes a find word a quick check. Before changing one list of files, search for the others, and see in a moment whether the change belongs in any of them.

What a find word replaces is a guide kept apart from the code. One kind of guide summarizes how each place works, and then every detail has two homes, and a change to one leaves the other wrong. A more careful kind stays at a high level and only lists the places, by path, with a line on each. That one drifts too: a file takes a new name, a refactor removes a step or adds one, and whoever made the change was working in the code and had no reason to think of a list somewhere else. Keeping such a guide true costs attention on every change, and a guide that is a little wrong sends its reader to the wrong place with confidence.

Two habits keep the searches clean. Writing about a list, in a document or a commit message, names the concern in plain words and leaves the marker out, which is why the example above uses a list that doesn't exist. And a find word is for the concern that sprawls. Code that sits together in one file already explains itself there, and a marker on it would only add a list with one place on it.

## Good names

A good name lets us define a thing once, precisely, and then say it in a word for as long as we work on it. Without a name, every mention is a description, and a description costs words each time and drifts a little with each retelling. For example, *the manual* names the small VitePress site off to the side of the code that holds our style guide, our design documents and our sprintdocs. That clause is what we'd otherwise say each time, a little differently.

A thing earns a name when it keeps coming up and takes a sentence or more to describe. Most things don't. Something we mention once or twice reads better in plain words, and a name for it would suggest a system where there isn't one.

Often the name already exists. Where the field has a word for the thing, we use that word, since a reader knows it or can look it up. Where the code already calls the thing something, we look there next, because the code is where a name first had to be exact. A nickname of our own is for what has neither.

A good nickname is plain and distinctive at once, and the two pull against each other. A word that is too common fails because it already means too much. *Page* would be a poor name for anything in a web project, where every layer speaks of pages. A word that is too strange fails the other way: a coined string of letters collides with nothing, and nobody understands it on sight or remembers it the next day. The names to look for sit between those, real words that mean little else in the project. *icarus* and *persephone*, the names of our libraries, are examples: each is a word a person knows, and nothing else here goes by it.

The best names also teach. A metaphor from everyday life can carry how a mechanism works, so a reader knows something true about the code before reading it. For example, a server seals a *letter* into an *envelope* and hands the envelope to a page, which can carry it and can't read it, and one of our servers opens it later.

A name should be easy to say. The developer often dictates, and we talk about these things more than we type them. A name that speech recognition hears correctly gets used, and one that has to be spelled out gets avoided.

A search tests a candidate. Before we settle on one, we search the whole repository for it and read what comes back. The count doesn't have to be zero. What matters is that the results show the thing the name is for, with at most a few strays a reader sorts at a glance, and don't bury it among many other uses of the word. A stray is often loose writing in a comment or a note, and we fix that writing then.

We choose names together, in chat. Claude may notice that something needs a name and suggest one, or the developer may ask for one, and we talk it over and settle it. The failure to avoid is a nickname the developer has never heard. Claude doesn't coin a name and then use it, in chat, in a summary or in a document, as though it were already ours.

Once a thing has a name, every mention uses that name and no other, since two words for one thing make a reader wonder whether they are two things. The name in turn means one thing: a word that names a system isn't also used for something unrelated, so a search for it stays clean. One word can run through all of a system, its command, its files and what its code calls them. Where a system has parts that are easy to blur, each part gets a name of its own. And a name for an open issue in a sprintdoc has internal capitals, like *SomeName*, which no ordinary word has, so a search finds it exactly.

When a name changes, the change goes all the way through in one pass: files, commands, identifiers, comments and notes together, so the project never speaks both names. We search for the old name and read every hit, since only reading tells whether a hit is the thing being renamed or another use of the word. A `ttd` note stays for the developer, who alone edits those. Then we search once more, and what remains should be only other uses of the word, or nothing.
