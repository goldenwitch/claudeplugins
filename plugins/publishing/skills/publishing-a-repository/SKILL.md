---
name: publishing-a-repository
description: Get a GitHub repository ready to be made public, or hold one that is public to the same rubric. Use before a private repository's visibility changes, when asked whether one is ready to publish or open-source, or to check what a public one lacks.
---

# Publishing a repository

A stranger who opens the repository learns what it is for and can try it, and finds nothing there that was to stay private. What
has been public can have been copied, so the first group below holds before anyone sees it. The owner decides when that is, and
alone makes it public.

Answer each line yes, no, or couldn't tell, with what you couldn't read. Work out what it takes to be sure of a yes in this
repository. Fix what can be undone, and ask the owner before you rewrite history, change a setting, or push a fix that gives away
a weakness. What you find goes to them and not on GitHub, and a secret isn't repeated.

`check.sh <clone> <owner/name>`, beside this file, answers what a program can. Its yes is about what it names, and not about the
whole line.

## Before it is public

- **Nothing in it was to stay private:** no secret, no personal detail that the owner hasn't agreed to, nothing of a private
  project. That goes for all that GitHub will show or still serves, and not only for the files: old and replaced commits, their
  messages and authors, conversations and their edits, and the logs of Actions. A secret that was found is replaced, whatever
  becomes of the history.
- **It is the owner's to give:** what is in it is theirs or marked with whose it is, its licence is complete and names it, and
  the licences of its dependencies allow that one.
- **It harms no one who takes it at its word:** the README says what it doesn't do and what harm it can do, and it has no known
  weakness that someone could use against them, which its code would show.
- **A stranger's code gets nothing:** none that they send runs with secrets, with write access, or on the owner's own computer.
- **A stranger understands it:** someone who knows nothing of it, such as a fresh agent that isn't told what you think, opens it,
  does what the README says, and can say what it is for. Every link opens for them.

## Soon after

- **A stranger can answer back:** the README says where to ask, and how to report a weakness privately, and that way is open.
- **GitHub says what it is:** it has a description. Until the owner thinks it fit for others to rely on, its releases on GitHub
  are marked as prereleases, and its documents don't say so.
- **The default branch is kept:** it can't be deleted or written over, and takes a change by pull request once CI has passed.
- **Outside code comes in only as the owner wants:** only collaborators can open a pull request, unless the owner chooses to take
  code from others. Such code comes under the repository's licence alone, so they couldn't sell it under another. If they take
  it, each run for someone new waits for their approval.
- **CI trusts no one it needn't:** where a job has secrets or can write, each action that isn't GitHub's own is pinned to a commit.
