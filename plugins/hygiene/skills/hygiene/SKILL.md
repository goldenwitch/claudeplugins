---
name: hygiene
description: Clean up a codebase without changing what it does, by deleting code that nothing needs, fixing or deleting tests that can't fail, splitting files that hold several things, and making docs, specs and comments true. Use when asked for a hygiene, cleanup, health or tech-debt pass, when a stretch of feature work has ended, or before several people or agents start work in the same code.
---

# Hygiene

Feature work leaves more behind than the program needs, and some of what is written stops being true. After a pass,
someone new to the code finds one place for each thing and can believe what they read there, and the program does
what it did before.

Take these in order. What is deleted needs no test, no new home and no documentation, and the tests have to be worth
trusting before they vouch for a move.

1. **Delete what nothing needs.** Look for code that only its tests call, a case that can no longer happen, an option
   that always has one value, a second way to do the same thing, and support for versions that no one runs. Before
   deleting, look for who would miss it, in configuration, scripts, contracts and the repositories that depend on this
   one too. The history may say why something odd is there.
2. **See each test fail.** Name the mistake that a test is for, make that mistake in the code, and run the test. One
   that still passes may compare the code with itself, test a stand-in, or assert what the compiler guarantees. Give
   it an expectation that comes from somewhere else, such as the spec or a worked example, or delete it. A test that
   sleeps waits for the event instead.
3. **Split files where unrelated changes meet.** The history shows which those are. Divide them by what changes
   together, whatever size that gives, and only move code in that change, so that a reviewer can check that nothing
   else happened.
4. **Make what is written true.** Check each claim in the docs, specs, help texts and comments against what the code
   does, and run the commands that they give. Where the two disagree, either can be wrong. Delete what repeats the
   code, and what tells of the past or of work to come. If you have the `writing` plugin, write by
   it.

Give each kind of change a pull request of its own. A bug that you find is the user's to weigh, so report it and keep
its fix out of the pass.

At the end, tell the user what went, what you left although it looked wrong and why, and the bugs you found.
