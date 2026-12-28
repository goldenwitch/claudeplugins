---
name: user-journeys
description: Write or revise user journeys, which say what people want to accomplish and how to tell it worked, without designing the solution. Use when asked for user journeys, a product design, a design doc or requirements from the user's side, when starting the design of a new feature or project, or when a design is called too descriptive, too much like a spec, absolute, persuasive or cryptic. For protocols, formats and interfaces use technical-specs instead.
---

# User journeys

A journey says what a person is trying to get done and how they can tell they did. It leaves the solution open,
so it still holds when the plan changes.

An idea about how something works isn't a journey, even when it is the user's own. From "the machine asks the
desk to fetch a URI", find who needs what, and write that. Tell the user where the mechanism should go instead.

Put them where the project keeps its designs, in its vocabulary, and in this form:

```markdown
## <What the person gets done>

<The situation in the first person: where I am, what I want, what makes it hard.>

*It worked when*

- <Something I could see or do.>
```

Check that each outcome:

- can be tried, and answered yes or no: not "I trusted what I saw", but "I could tell when it was out of date"
- is the person's to notice, not the system's business
- can't fail for reasons outside the product

Together they should cover the obvious, such as that typing works, and what the person learns when it fails.
Three to five are usually enough. More often means that a specification is growing.

Leave out what the user has put in a later version, including under another name: "decide who can use my
computer" is identity. In your message, list the outcomes you inferred and the choices that are the user's.

Write it by [wording.md](../../references/wording.md). Then have someone without the background read it, such as
a fresh agent, and say what they couldn't check, had to read twice, or saw already decided.
