---
name: hygiene
description: Clean up a codebase without changing what it does, by deleting code that nothing needs, fixing or deleting tests that can't fail, splitting files that hold several things, and making docs, specs, diagrams and comments true. Use when asked for a hygiene, cleanup, health or tech-debt pass, when a stretch of feature work has ended, or before several people or agents start work in the same code.
---

# Hygiene

After a pass, someone new to the code finds one place for each thing and can believe what they read there, and the
program does what it did before. How to get there depends on the code. These are what turned out to matter most, and
weren't obvious.

- **Less is the best result.** What is gone needs no test, no new home and no page, so look there first. The largest
  finds are often a second way to do what another part or a library does already, and not code that nothing calls.
- **A test is worth what it catches.** Tests that read well have passed with the code broken, or for another reason
  than the one in their name, and only breaking the code showed it. Where nothing notices a break, ask whether the
  code is needed before asking for a test.
- **An odd failure is evidence.** A test that hangs or fails only under load has often found a real fault, which a
  longer timeout or another clock would hide. What goes wrong at an exact moment shows when an operation is stopped
  after each of its steps in turn.
- **A file is too large when unrelated changes meet in it.** The history shows where, and length doesn't.
- **Either side of a contradiction can be wrong:** the text, the code, or neither, where a design is ahead of the
  code. Making them agree without finding out which buries a fault.
- **People build from a diagram,** whatever the page calls it. Whoever drew it sees what they meant, so it takes
  someone else to hold it against the code. What is missing is usually how things fail: a refusal, a restart, a lost
  connection.
- **The docs hold commands that deploy and delete.** Trying out what they say stops short of those.
