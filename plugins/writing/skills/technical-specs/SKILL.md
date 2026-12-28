---
name: technical-specs
description: Write, revise or review a technical specification, which lets people build separately and have the results work together, such as for a protocol, contract, file format, API, command interface or subsystem behavior. Use when asked for a spec, a technical design or proposal, or requirements for implementers, or to check one for ambiguity, absolutes, duplication or rot. For what people want to accomplish use user-journeys instead, and leave a guide, README or design note as what it is.
---

# Technical specifications

Two people should be able to build from a specification separately, without speaking, and have their work fit
together. Put in what changes what either of them builds, and leave out the rest. They will build whatever it
says, so its facts have to be true and its choices have to be ones the user would stand behind.

Read [wording.md](../../references/wording.md) before writing.

1. **Start from what exists.** Read the code, the contract and the current documents, and take each claim about
   today from there. Work through each example, check each schema, and find what sets each limit. Tell the user
   which ones you couldn't, and any number you chose yourself.
2. **Reuse a path before adding one.** Someone has to maintain every new mechanism, kind of message, special rule
   and compatibility with an older version. Whether one is needed is the user's choice.
3. **Bring the user the choices they would be surprised to find later,** such as what a person sees, what is
   exposed, or the scope. Ask before writing. If you can't, write in what you recommend and put those choices
   first in your message.
4. **Open with what it is for,** in plain sentences: who acts, what goes in, what comes out, and how it works in
   outline. Then give the behavior in order, what can go wrong and what each side does about it, and what it relies
   on. If the project has its own form for specs, use that.
5. **Try to read each requirement two ways.** "The file is closed when done" leaves both builders to guess who
   closes it and when. "The desk closes the file when the last part arrives" doesn't. Tie it to something they
   can observe: "restarted" is when the machine reports it, not ten seconds later.
6. **Keep MUST, SHOULD and MAY for what an implementation is held to,** and use plain sentences for what follows
   from it, so the rules stand out. Give a rule's reason beside it when it isn't obvious. If you can't find one,
   question the rule.
7. **State each rule in one place** and refer to it from elsewhere, including when that place is the code, a
   contract or a help text, because copies drift. A change you are proposing to one of those does belong here.

Then have someone without the background, such as a fresh agent, say what they would build from it and where they
had to guess. Fix what caused each finding, which may mean deleting a rule.
