# techniques

Ways of working in this repository that aren't matters of style: each one solves a problem the code keeps running into, and says how we solve it here.

## Find words

Some concerns can't live in one place. How an error travels from where it's thrown to where staff read about it, or which files a tool hashes, deletes or skips: to understand one of these whole, a reader has to see several stretches of code that work closely together and sit in different files, different workspaces, even different languages. Explaining one to a teammate is a tour, from this file to that one, and then to where the next thing runs.

A find word lets the code give that tour itself. At each place that belongs to the concern, a comment carries a marker: the word `FindWord`, a space, and the name of the list this place is on. The rest of the line says what this place does among the others. With a made-up list named for teapots, a line in JavaScript reads:

```js
// FindWord TeapotExample: the kettle's own handler, which catches what the stove throws and passes it on to the cup
```

To take the tour, search for the marker. `git grep "FindWord TeapotExample"` prints every place on that list, each with its own line of explanation, and reads only the files git tracks, so nothing installed or built gets in the way. `git grep -ho "FindWord [A-Za-z]*" | sort | uniq -c` prints every list there is and how many places each has. A reader who meets a marker cold and wonders what it means searches for `FindWord` alone, and arrives here.

The marker always has those parts in that order. `FindWord` comes first, spelled the same everywhere, and tells a reader that this place is tagged onto a list. The list's name follows, in PascalCase like `FindWord` itself, so no ordinary sentence contains either word and a search finds markers and nothing else. Name a list for the concern it gathers, in words we'd say aloud when we talk about it. The marker goes in a comment, so it works in any file that can hold one, whatever the language.

A marker belongs to the code beside it. Add one when a new place joins a concern, in the same change that adds the place. When the code goes, its marker goes with it, and when a file moves or takes a new name, the marker moves along untouched. So the list is never written down anywhere and never needs upkeep: the search is the list, and it is correct every time it runs. That also makes a find word a quick check. Before changing one list of files, search for the others, and see in a moment whether the change belongs in any of them.

What a find word replaces is a guide kept apart from the code. One kind of guide summarizes how each place works, and then every detail has two homes, and a change to one leaves the other wrong. A more careful kind stays at a high level and only lists the places, by path, with a line on each. That one drifts too: a file takes a new name, a refactor removes a step or adds one, and whoever made the change was working in the code and had no reason to think of a list somewhere else. Keeping such a guide true costs attention on every change, and a guide that is a little wrong sends its reader to the wrong place with confidence.

Two habits keep the searches clean. Writing about a list, in a document or a commit message, names the concern in plain words and leaves the marker out, which is why the example above uses a list that doesn't exist. And a find word is for the concern that sprawls. Code that sits together in one file already explains itself there, and a marker on it would only add a list with one place on it.
