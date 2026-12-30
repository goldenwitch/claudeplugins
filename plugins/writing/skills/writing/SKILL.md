---
name: writing
description: Write, edit or review a text that people or agents will rely on, such as a README, guide, design, user journey, specification, proposal, vocabulary, skill, CLAUDE.md or agent prompt. Use when asked for one of these, after changing one that sits among others, or when a text is called unclear, ambiguous, absolute, persuasive, repetitive or too long.
---

# Writing

Someone who wasn't there reads the text, takes it the one way you meant, and can act on it, today and next year.
Whatever doesn't serve that comes out.

## Every text

1. **Start from the reader.** Who are they, and what should they know or do afterwards? A sentence that changes
   neither, such as one about the document itself, tells them nothing.
2. **Say what is.** Name who does what, and when. "Rescue writes only what the operator confirmed" became "the
   operator confirms what is written before rescue writes it". A limit is said by what there is too: "it can't show
   Windows" became "the computer that you see runs Linux". When someone asks for what a thing can't do, that is how to
   answer, in the place where the reader needs each limit, and with no section or list of what is missing: what a
   thing isn't has no end. Use a negative only where the reader would otherwise assume the opposite.
3. **Leave one reading.** You know what you meant, so look for the reading that you didn't: "replace a secret that you
   find" could mean to take the secret out of the file, or to have it revoked. Where *it*, *that* or *the other* fits
   two things, repeat the name.
4. **Make it true, and so that it stays true.** Check each claim against what the system does, those that were there
   before you too, and tell the user which ones you corrected or couldn't check. Status, history and plans belong in
   the pull request. Only a proposal describes a change to come, and says that it is one.
5. **Settle it before you write it.** Nobody can act on an open item. Bring the user the choices that they would be
   surprised to find later, with what you'd do and what it costs.
6. **Say each thing once,** in the text that owns it, and link there from elsewhere. Read the texts around yours
   first, and put each part of something new where its kind is kept. What is enforced or generated, such as a contract
   or a help text, is the better home. Where two copies disagree, find out which is true. Call one thing by one word,
   and give a word with a sense of its own an entry in the project's `vocabulary.md`.
7. **Try it on someone fresh,** such as an agent that isn't told what you think. Have them use the text for what it is
   for, and say where they had to guess. Fix the cause, which is often a sentence to delete.

## A guide or a README

It follows what the reader does. Give the whole path first, in a few steps, and then what to do at each, with the
example after the words that explain it. Say outright what to do where a mistake costs the reader something, such as
their data. A README also tells someone who came from nowhere what the thing is for.

## A user journey

A journey says what a person wants to get done and how they can tell that they did, and leaves how to whoever builds
it. A user often describes a mechanism: find who needed something, and what they were in the middle of.

```markdown
## <What the person gets done>

<The situation in the first person: where I am, what I want, what makes it hard.>

*It worked when*

- <Something I could see or do.>
```

Someone who has just tried it could answer each outcome yes or no, and a no would be the product's fault. Three to
five outcomes usually cover it, from the first thing the person does to something going wrong.

## A specification

One person builds from it and another writes the tests, without speaking, and their work fits together. Specify the
least that does what was asked, by what exists already: each new message, state or mode has to be built, tested and
maintained, so what goes further is the user's to choose, beside the smaller way.

Open with who acts, what goes in and what comes out. Follow the thing from how it begins to how it ends, with what
each side does where something fails or two things come at once. Give the cases that a tester would try, each with
what they would see, and hold them against the rules: where the two disagree, a builder and a tester would too. Say
what it relies on, and who makes a change that it needs elsewhere. Where today's system does otherwise, the
specification says so, and not only your message. What goes away once it is built, such as the changes to make in the
code, stays in a proposal and out of the lasting pages. Tie each requirement to something that a builder can observe,
keep MUST, SHOULD and MAY for requirements, and give a reason where it isn't obvious.

## Instructions for an agent

The reader is capable. Say what a good result is and why, and let the specifics be theirs. Find out what agents got
wrong, from the user or the history, and keep a specific for that: name the tempting move, what forbids it, and what
to do in its place. A rule is as narrow as the mistake that it prevents, and agrees with the project's own
specifications. Give each intent one line, chosen from several that differ in kind, and come out shorter than you
began. Tell the user what you took out, and what an agent no longer sees. When someone corrects a result, find the
line that carries that intent, and choose again.
