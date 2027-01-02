---
name: publishing-a-repository
description: Get a GitHub repository ready to be made public, or hold a public repository to the same rubric. Use before a private repository's visibility changes, when asked whether a repository is ready to publish or open-source, or to check what a public repository lacks.
---

# Publishing a repository

A stranger who opens the repository learns what it is for, can try it, and finds nothing private in it. Whatever has
been public can have been copied, so every item under "Before the repository is public" holds first. The owner
decides when to publish, and only the owner changes the visibility.

Answer each item yes, no, or couldn't tell, and say what you couldn't read. Work out what it takes to be sure of a
yes for the repository at hand. Make a fix yourself where the fix can be undone. Ask the owner before you rewrite
history, change a setting, or push a fix that gives away a weakness. Report your findings to the owner directly and
not on GitHub, and never repeat a secret.

`check.sh <clone> <owner/name>`, beside this file, answers what a program can. A yes from the script covers what its
output names, and the rest of the item is still yours to answer. The script runs nothing that is in the clone.

## Before the repository is public

- **Nothing private is in the repository:** no secret, no personal detail that the owner hasn't agreed to publish,
  nothing about a private project. Look at everything that GitHub will show or still serves: the files, old and
  replaced commits, commit messages and authors, conversations and their earlier versions, and the logs of Actions.
  Have the owner revoke every secret that you find, even if the history is rewritten.
- **The owner has the right to publish everything in the repository:** each part is the owner's own work, or is
  marked with its author and a licence that allows publishing it. The repository's licence is complete and names the
  repository. The licences of the dependencies allow the repository's licence.
- **The README is honest about harm:** it says what harm the code can do to the person who runs it. The code has no
  known weakness that an attacker could use, since publishing the code shows the weakness.
- **A stranger's code gets nothing:** code from a stranger's pull request never runs with secrets, with write
  access, or on the owner's own computer.
- **A stranger understands the repository:** someone who knows nothing about it, such as a fresh agent that isn't
  told what you think, opens it, follows the README, and can say what the repository is for. Every link opens for a
  stranger, once the repository itself is public. To report a weakness, they may have to sign in.

## Soon after

- **A stranger can answer back:** the README says where to ask questions and how to report a weakness privately, and
  private reporting is turned on.
- **GitHub shows what the repository is:** the repository has a description. Until the owner decides that others can
  rely on the code, its releases on GitHub are marked as prereleases. The documents don't mention how finished the
  code is.
- **The default branch is protected:** nobody can delete it or force-push to it, and a change reaches it by a pull
  request that has passed CI.
- **The owner decides about outside code:** only collaborators can open a pull request, unless the owner chooses to
  take code from others. Outside code stays its author's and comes under the repository's licence, so the owner can
  do with that code only what the repository's licence allows. If the owner takes outside code, CI waits for the
  owner's approval before it runs a new contributor's pull request.
- **CI trusts few actions:** in a job that has secrets or can write, every action is pinned to a commit, except
  GitHub's own actions.
