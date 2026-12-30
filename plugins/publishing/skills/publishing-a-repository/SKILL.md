---
name: publishing-a-repository
description: Get a GitHub repository ready to be made public, or hold one that is public to the same rubric. Use before a private repository's visibility changes, when asked whether one is ready to publish or open-source, or to check what a public one lacks.
---

# Publishing a repository

A stranger who opens the repository learns what it is for, what it does and doesn't do, and how to try it. Nothing in it was to
stay private. Its owner alone makes it public.

Answer each question yes or no. Fix what you can in a pull request, and bring the owner the rest. The repository isn't ready
while a question of the first group is a no, or one that you couldn't answer.

`check.sh <clone> <owner/name>`, beside this file, answers those marked ⚙, and says `?` for what it couldn't tell. It needs `git`
and `gh`, and the default branch checked out.

Tell the owner what you find in your messages and not on GitHub, and say where a secret or an address is without repeating it.
A secret that was found is replaced where it is used, whatever becomes of the history. Whether to rewrite the history, or publish
a new repository without it, is the owner's choice. Pushing a rewritten history leaves `refs/pull/*` and the old commits on
GitHub, and only its support can remove those.

## Before it is public

What has been public can have been copied, so taking it back doesn't undo it. Strangers see the history of Actions and its logs
too.

1. Does a secret scanner, such as gitleaks, find nothing in any commit? Fetch `refs/pull/*`, which a clone leaves out, and the
   commits that a force push replaced, which GitHub still serves (`gh api
   'repos/<owner/name>/activity?activity_type=force_push'`). Give it the messages of commits and tags as a file: gitleaks reads
   only what commits change.
2. Has someone read the issues, pull requests, reviews and releases, the earlier versions of those that were edited, and the logs
   and artifacts of Actions, and found no secret, no personal detail, and nothing about a private project that its owner
   wouldn't publish?
3. Is the owner content for each name and email address in the commits and the files to be public? List them, and ask.
4. Is every repository of the owner's that it links to, in its files, issues and pull requests, public? (its files: ⚙)
5. Is everything in it the owner's to license, or marked with whose it is? Do the licences of its dependencies allow its own?
6. Is there a `LICENSE`? Where that is BUSL-1.1, does it name this repository, are `NOTICE` and `COMMERCIAL-TERMS.md` there, and
   does `ci/spdx.sh` find the licence's identifier in each source file? ⚙
7. Does the README say what it doesn't do, and what harm it can do?
8. Is each way that is known for it to lose data, or to let someone do what they shouldn't, fixed in the default branch, and did
   every check pass on the newest commit there? (the checks: ⚙)
9. Does no stranger's code run with secrets, with write access, or on the owner's own computer? Look for `pull_request_target`,
   `workflow_run` and `self-hosted` in the workflows. (whether they are there: ⚙)

Last, have someone who knows nothing of it, such as a fresh agent that isn't told what you think, open it, do what the README
says, and say what it is for and what is wrong.

## Soon after

10. Does the README open with what it is for, and have commands to try it that worked in a new clone?
11. Does a change that passes the README's commands for developing it pass CI, but for what the README says CI adds?
12. Does the README say where to ask, and link to where a weakness is reported privately, and is private reporting on? (all but the
    first: ⚙)
13. Does it have a description on GitHub? ⚙
14. While it is a prerelease, does GitHub mark its newest release as one, and do its documents leave that out? (the mark: ⚙)
15. Does the default branch refuse deletion and force pushes, and take changes by pull request once CI has passed? ⚙
16. Can only collaborators open a pull request, unless the owner takes code from others? Code from others comes under the
    repository's licence alone, so the owner can't sell it under another. ⚙
17. If anyone can open a pull request, does each run for someone who isn't a collaborator wait for the owner's approval?
18. In each job that has secrets or can write, is every action pinned to a commit, but for GitHub's own (`actions/…`)?
