---
name: publishing-a-repository
description: Get a GitHub repository ready to be made public, or hold one that is public to the same rubric. Use before a private repository's visibility changes, when asked whether one is ready to publish or open-source, or to check what a public one lacks.
---

# Publishing a repository

A stranger who opens the repository learns what it is for, what it does and doesn't do, and how to try it. Nothing in it was to
stay private. Its owner alone makes it public.

Answer each question yes or no. `check.sh <clone> <owner/name>`, beside this file, answers those marked ⚙. It needs `git`, `gh`
and `jq`. Tell the owner what you find in your messages and not on GitHub, and say where a secret or an address is without
repeating it. Rewriting history is the owner's choice.

## Before it is public

What was public once has been copied. Strangers see the history of Actions and its logs too.

1. Does a secret scanner, such as gitleaks, find nothing in any branch, tag or `refs/pull/*`, commit messages included?
2. Has someone read the issues, pull requests, reviews, releases, and Actions logs and artifacts, and found no secret, no personal
   detail, and nothing about a private project that its owner wouldn't publish?
3. Is the owner content for each name and email address in the commits to be public?
4. Is every repository of the owner's that it links to public? ⚙
5. Is everything in it the owner's to license, or marked with whose it is? Do the licences of its dependencies allow its own?
6. Does `LICENSE` name this repository, are `NOTICE` and `COMMERCIAL-TERMS.md` there, and does each source file have its
   identifier? ⚙
7. Does the README say what it doesn't do, and what harm it can do?
8. Is each way of losing data that is known fixed in the default branch, and did the last run there pass? (the run: ⚙)
9. Does no workflow use `pull_request_target`, and does one that a pull request starts use no secrets? ⚙

## Soon after

10. Does the README open with what it is for, and have commands to try it that worked in a new clone?
11. Are the commands to develop it the ones that CI runs?
12. Does the README say where to ask and how to report a weakness privately, and is private reporting on? ⚙
13. Does it have a description on GitHub? ⚙
14. Does GitHub mark it as a prerelease, for as long as it is one, and do its documents leave that to GitHub? (the mark: ⚙)
15. Does the default branch refuse deletion and force pushes, and take changes by pull request once CI has passed? ⚙
16. Can only collaborators open a pull request, unless the owner takes code from others? Code from others comes under the
    repository's licence alone, so the owner can't sell it under another.
17. Does a run for someone from outside wait for the owner's approval?
18. Is an action that isn't GitHub's pinned to a commit in each job that has secrets or can write?

Then have someone who knows nothing of it, such as a fresh agent that isn't told what you think, open it, do what the README says,
and say what it is for and what is wrong.
