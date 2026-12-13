#!/usr/bin/env python3
"""
diffy makes a readable git diff between two points in our commit history.

Run it from the repository's root, as `diffy` if the shell has that alias, `./diffy.py`, or `python3 diffy.py`. The diff prints to stdout, so redirect or pipe it like git diff:

  diffy                  > diff.diff   # like `git diff`: the newest commit (HEAD) -> the working tree
  diffy Addr96           > diff.diff   # the Addr96 commit -> the working tree
  diffy Firs10 Seco20    > diff.diff   # one commit -> another
  diffy HEAD~3           > diff.diff   # anything git takes for a commit works as a point too

  diffy Addr96 . -skip wrapper md  > diff.diff   # also leave out files whose names match these terms

Both points have defaults: omit the second for the working tree, and omit both for HEAD to the working tree. A '.' is the explicit way to say the working tree.

Here's what diffy does that plain git diff doesn't.

It takes wrapper labels. A wrapper label is the short form of the wrapper hash that pnpm wrap makes, a word and digits like Addr96 or Crun39, and we open a commit's message with it. diffy looks up the commit whose message starts with that word. A point that's no commit's label goes to git as it is, so a SHA, a branch or HEAD~3 works too.

It skips files by name. The skip list below always applies: pnpm-lock.yaml is tracked on purpose, but its diff is huge and machine-generated and never worth reading. Words after -skip add more, for this run only.

It says which new files the diff can't show. git diff leaves out a file git doesn't track yet, so when the diff runs to the working tree, diffy names those files on its status line, where a reader would otherwise never learn the diff is missing them. To get one into the diff, stage it.

A skip term can be as broad or as targeted as you like. It matches a file when it equals the whole path, one path segment (a complete filename or directory name), or one whole word of the name. Words are the pieces between dots, dashes, and underscores, compared ignoring case. So `-skip yaml` drops sem.yaml and pnpm-lock.yaml both, while `-skip pnpm-lock.yaml` drops only the lockfile and lets sem.yaml through, and `-skip icarus/wrapper.js` names one exact file. Only whole words match: `-skip md` drops every .md file, including deleted ones, while namemd.js shines through, because "md" is only part of that name. Plain terms mean nothing to quote and nothing for the shell to expand. There are no glob patterns; name the words instead.

The keep list is the exception to skipping. README.md is always part of the diff, even under `-skip md`, because it's short and it introduces the repository whose changes follow.
"""
import sys, subprocess, difflib, re # The "did you mean" hint on a mistyped label comes from difflib, and re splits names into words for skip matching.

# FindWord FileList: skip terms, words in a file's name that make diffy exclude it from every diff
skip = ['pnpm-lock.yaml'] # the always-on skips, spoken in the same terms as -skip; add more machine-generated noise here
# FindWord FileList: keep paths, files diffy includes in a diff even when a skip term matches
keep = ['README.md'] # never skipped, no matter what matches

def git(*args): # run git in the current folder, the repository's root, or bail with its error
	r = subprocess.run(['git', *args], capture_output=True, text=True)
	if r.returncode != 0:
		sys.exit(f"diffy: git {args[0]} failed: {r.stderr.strip()}")
	return r.stdout

def find_label(label): # wrapper label -> commit SHA, or None with the labels we saw, to suggest from
	seen = []
	for line in git('log', '--format=%H %s').splitlines():
		sha, _, subject = line.partition(' ') # Each line is "<sha> <subject>".
		words = subject.split()
		if not words:
			continue
		if words[0] == label: # The wrapper label is the subject's first word.
			return sha, seen
		if len(words[0]) == 6 and words[0].isalnum() and not words[0].isalpha():
			seen.append(words[0]) # collect label-shaped words (6 characters, letters and digits) to suggest
	return None, seen

def resolve(point): # a point from the command line -> a commit SHA git can diff
	sha, seen = find_label(point) # a wrapper label first, since that's what we type most
	if sha:
		return sha
	r = subprocess.run(['git', 'rev-parse', '--verify', '--quiet', point + '^{commit}'], capture_output=True, text=True) # then whatever git itself takes for a commit: HEAD, a SHA, a branch
	if r.returncode == 0:
		return r.stdout.strip()
	near = difflib.get_close_matches(point, seen) # a mistyped Addr69 -> Addr96
	hint = f"; did you mean {', '.join(near)}?" if near else ''
	sys.exit(f"diffy: no commit whose message starts with '{point}', and git knows no commit by that name{hint}")

def path_terms(path): # everything a skip term can match: the whole path, each segment, and each segment's whole words
	terms = {path.lower()}
	for segment in path.lower().split('/'): # a directory name or the filename
		terms.add(segment)
		terms.update(w for w in re.split(r'[._-]', segment) if w) # and its words, split on dots, dashes, and underscores
	return terms

def main():
	args = sys.argv[1:]
	skips = list(skip) # Every run starts with the always-on skips,
	if '-skip' in args: # and words after -skip join them, this run only.
		i = args.index('-skip')
		skips += [s.lower() for s in args[i+1:]]
		args = args[:i]
		if len(skips) == len(skip):
			sys.exit("diffy: -skip needs one or more words after it")
	skips = list(dict.fromkeys(skips)) # dedupe, keeping order
	if len(args) > 2: # fail fast on misuse; full usage is in the block up top
		sys.exit("diffy: [from] [to|.] [-skip word ...]")
	from_arg = args[0] if len(args) >= 1 else 'HEAD' # default from: the newest commit, like git diff
	to_arg = args[1] if len(args) >= 2 else '.' # default to: the working tree
	points = [resolve(from_arg)] # the SHAs git will diff: one for commit -> working tree, two for commit -> commit
	if to_arg == '.':
		to_desc = 'working tree'
	else:
		points.append(resolve(to_arg))
		to_desc = f"{to_arg} ({points[1][:10]})"

	def skipped(path): # true when a skip term matches this path and the keep list doesn't hold it, since keep shines through every skip
		return bool(path_terms(path) & set(skips)) and path not in keep

	names = git('diff', '--name-only', *points).splitlines() # the diff's files first, deleted ones included, so skips reach those too
	dropped = [p for p in names if skipped(p)] # match skip terms here, because git pathspecs can't match whole words
	diff = git('diff', *points, '--', '.', *[f':(exclude){p}' for p in dropped]) # and exclude the matches by exact path
	sys.stdout.write(diff) # the diff -> stdout, so '>' or '|' can capture it

	status = f"diffy: {from_arg} ({points[0][:10]}) -> {to_desc}; skipped {', '.join(p.split('/')[-1] for p in dropped) or 'nothing'}" # just the filenames, of only the files that had changes to hide
	if to_arg == '.':
		untracked = [p for p in git('ls-files', '--others', '--exclude-standard').splitlines() if not skipped(p)] # new files git doesn't track or ignore, which git diff can't show
		if untracked:
			status += f"; untracked and not in the diff: {', '.join(untracked)}"
	print(status, file=sys.stderr) # status -> stderr, never into the file

if __name__ == '__main__':
	main()
