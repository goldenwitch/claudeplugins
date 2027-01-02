---
name: hygiene
description: Clean up a codebase without changing what it does, by deleting code that nothing needs, fixing or deleting tests that can't fail, splitting files that hold several things, and making docs, specs, diagrams and comments true. Use when asked for a hygiene, cleanup, health or tech-debt pass, when a stretch of feature work has ended, or before several people or agents start work in the same code.
---

# Hygiene

Feature work leaves more behind than the program needs, and some of what is written stops being true. After a pass,
someone new to the code finds one place for each thing and can believe what they read there, and the program does
what it did before.

What is deleted needs no test, no new home and no documentation, and the tests have to be worth trusting before they
vouch for a move, so the order matters.

1. **Delete what nothing needs:** code that only its tests call, a case that can no longer happen, an option that
   always has one value, a second way to do the same thing, support for versions that no one runs. Configuration,
   scripts, contracts and other repositories can need it too. Ask where you can't see whether they do.
2. **See each test fail.** Reading a test doesn't show that it can. In the code, make the mistake that the test is
   for. One that still passes may compare the code with itself, test a stand-in, assert what the compiler
   guarantees, or pass for another reason than the one in its name. Its expectation has to come from somewhere else,
   such as the spec or a worked example. Begin with the tests for what would hurt most. Where a test sleeps, have it
   wait for the event instead.
3. **Split files where unrelated changes meet,** which the history shows. Divide them by what changes together,
   whatever size that gives, and change nothing else in that step.
4. **Make what is written true.** Check each claim in the docs, specs, help texts and comments against what the code
   does. Of the commands in them, run only those that build, test or read. Where the two disagree, either can be
   wrong: a design can describe what is yet to be built, and the code can have a bug, which you report. Delete what
   repeats the code. Status and plans belong in changelogs, records of decisions and proposals, and not in the pages
   that are meant to last.
5. **Chart what goes through states.** People build from a diagram whether or not it is called a specification, so
   each state and each way between two has to be one that the code has, with its cause and who brings it about, and
   none may be missing. Have someone who didn't draw it, such as a fresh agent, find each in the code and say what
   they could take wrongly.
