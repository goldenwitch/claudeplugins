---
name: technical-specs
description: Write or revise technical specifications, which two people could build from separately and have the results work together, such as a protocol, contract, file format, API, command interface or subsystem behavior. Use when asked to write a spec, a technical design or proposal, or requirements for implementers, or to review one for ambiguity, absolutes, duplication or rot. For what people want to accomplish use user-journeys instead, and don't turn a guide, README or design note into a spec.
---

# Technical specifications

Two people should be able to build from a specification separately and have their work fit together. Cut what
wouldn't change what either of them builds.

- **Start from what exists.** Read the code and contracts, and take claims about today from there.
- **Reuse before adding.** Prefer one path that every caller uses, in a pattern the project already has.
- **Leave the user their choices:** what a person sees, what is exposed, the scope. If you can't ask first, write
  in what you recommend and put those choices at the top of your message, with any number you made up.
- **Give each requirement one reading.** Name the side that acts, the moment, and a result that can be observed.
  Use MUST, SHOULD or MAY where a builder could otherwise choose differently, and plain sentences for the rest.
- **Put the reason beside a rule** when it isn't obvious. If you can't say what the rule protects, cut it.
- **State each rule in one place.** Refer to what the code, a contract or a help text already defines.
- **Say what each side does when something fails.**

Leave out compatibility with older versions unless asked, work for later, and examples nobody has run.

Write it by [wording.md](../../references/wording.md), in the project's own form if it has one. Then ask someone
without the background, such as a fresh agent, what they would build and where they had to guess.
