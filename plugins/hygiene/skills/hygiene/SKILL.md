---
name: hygiene
description: Clean up a codebase without changing what it does, by deleting code that nothing needs, fixing or deleting tests that can't fail, splitting files that hold several things, and making docs, specs, diagrams and comments true. Use when asked for a hygiene, cleanup, health or tech-debt pass, when a stretch of feature work has ended, or before several people or agents start work in the same code.
---

# Hygiene

Feature work leaves more behind than the program needs, and some of what is written stops being true. After a pass,
someone new to the code finds one place for each thing and can believe what they read there, and the program does
what it did before.

Delete first, then see to the tests, then move code, then the texts. What is gone needs no test, no new home and no
page, and a move is only as safe as the tests.

- **A test that reads well can still be unable to fail.** In the code, make the mistake that the test is for, and
  watch. Some pass for another reason than the one in their name.
- **A mistake that no test notices can mean that the code isn't needed.** Try to delete that code before you write a
  test for it.
- **Look for a second way to do what a library or another part does already.** Taking the one there is can remove
  more than any search for dead code.
- **A test that hangs or fails only under load has often found a real fault.** On a paused clock, a timeout says
  that everything waits for something that won't come. Find what that is before you change the test or its clock.
- **To find what goes wrong at an exact moment, stop the operation after each single step,** and check what must
  hold after every one.
- **Split a file where unrelated changes meet in its history,** and not by its length.
- **Where a text and the code disagree, the code can be the one that is wrong,** and a design can be ahead of it.
  Say which, rather than making them agree.
- **Commands in the docs can deploy or delete.** Run those that build, test or read.
- **A state diagram is taken as the specification,** whatever the page says of it. Have someone who didn't draw it
  find each state and arrow in the code, with its cause and who brings it about, and look for those that are
  missing: failure, refusal, a restart, a lost connection. Expect to correct most of them.
