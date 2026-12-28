---
name: user-journeys
description: Write or revise user journeys, which say what people want to accomplish and how to tell it worked, without designing the solution. Use when asked for user journeys, a product design, a design doc or requirements from the user's side, when starting the design of a new feature or project, or when a design is called too descriptive, too much like a spec, absolute, persuasive or cryptic. For protocols, formats and interfaces use technical-specs instead.
---

# User journeys

A journey says what a person is trying to get done and how they can tell they did. Whoever builds it chooses how,
so the journey still holds when the plan changes.

Read [wording.md](../../references/wording.md) before writing.

1. **Find the person behind the idea.** Users often describe a mechanism, such as "the machine asks the desk to
   fetch a URI". Ask who needed something at that moment, and what they were in the middle of. Write that, and tell
   the user where the mechanism should go instead.
2. **Write each journey in this form,** where the project keeps its designs:

   ```markdown
   ## <What the person gets done>

   <The situation in the first person: where I am, what I want, what makes it hard.>

   *It worked when*

   - <Something I could see or do.>
   ```

3. **Give each outcome to someone who has just tried it.** Could they answer yes or no from what they saw, and
   would a no be the product's fault? "I trusted what I saw" fails that. "I could tell when the picture was out of
   date" passes.
4. **Walk through it once,** from the first thing they do to something going wrong, and cover what matters most.
   The obvious is easy to miss: a remote desktop needs to say that typing works. Three to five outcomes usually do,
   and more often means that a specification is growing.
5. **Keep to what the user has asked for now.** Something they put in a later version can return under another
   name: "decide who can use my computer" is identity. In your message, list what they would be surprised to find
   in the document: outcomes you inferred, and choices that are theirs.

Then have someone without the background, such as a fresh agent, say what they couldn't check, had to read twice,
or saw already decided.
