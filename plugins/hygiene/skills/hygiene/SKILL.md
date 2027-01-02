---
name: hygiene
description: Clean up a codebase without changing what it does, by deleting code that nothing needs, fixing or deleting tests that can't fail, splitting files that hold several things, and making docs, specs, diagrams and comments true. Use when asked for a hygiene, cleanup, health or tech-debt pass, when a stretch of feature work has ended, or before several people or agents start work in the same code.
---

# Hygiene

Feature work leaves more behind than the program needs, and some of what is written stops being true. After a pass,
someone new to the code finds one place for each thing and can believe what they read there, and the program does
what it did before.

Run the whole test suite before you begin and after each step. Take the steps in order: what is deleted needs no
test, no new home and no documentation, and the tests have to be worth trusting before they vouch for a move.

1. **Delete what nothing needs.** Look for code that only its tests call, a case that can no longer happen, an
   option that always has one value, a second way to do the same thing, and support for versions that no one runs.
   Before deleting, look for who would miss it, in configuration, scripts, contracts and the repositories that
   depend on this one too. Ask the user where others could use it and you can't see whether they do. The history may
   say why something odd is there.
2. **See each test fail.** Reading a test doesn't show that it can. Name the mistake that it is for, make that
   mistake in the code, run the test, and put the code back. One that still passes may compare the code with itself,
   test a stand-in, assert what the compiler guarantees, or pass for another reason than the one in its name. Give
   it an expectation that comes from somewhere else, such as the spec or a worked example, or delete it. Begin with
   the tests for what would hurt most, and say how far you got. Where a test sleeps, have it wait for the event
   instead.
3. **Split files where unrelated changes meet.** The history shows which those are. Divide them by what changes
   together, whatever size that gives. That change moves code and does only what the move needs, such as visibility,
   so that a reviewer can check that nothing else happened.
4. **Make what is written true.** Check each claim in the docs, specs, help texts and comments against what the code
   does, and run the commands that only build, test or read. Where the two disagree, either can be wrong: a design
   can describe what is yet to be built, and the code can have a bug, which you report. Delete what repeats the
   code. Take status and plans out of the pages that are meant to last, and leave changelogs, records of decisions
   and proposals. If you have the `writing` plugin, write by it.
5. **Chart what goes through states,** with a state diagram beside the text, and check the diagrams that are there.
   People build from a diagram whether or not it is called a specification, so each state and each way between two
   has to be one that the code has, with its cause and who brings it about, and none may be missing. Have someone
   who didn't draw it, such as a fresh agent, find each in the code and say what they could take wrongly.

Keep each kind of change to a pull request of its own, or to a commit where there is to be one pull request. A bug
that you find, or something that no test checks, is the user's to weigh: report it, and keep it out of the pass.

At the end, tell the user what went, what you left although it looked wrong and why, and what you found.
