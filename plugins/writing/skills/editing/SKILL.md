---
name: editing
description: Edit a set of documents together so that each thing is said once and linked to from elsewhere. Use after writing or changing a document that sits among others, when asked to edit, tidy, consolidate or deduplicate docs, when documents overlap, drift or contradict each other, or before merging a documentation change.
---

# Editing

Each thing is said once, in the place a reader would look for it, and other places link there. Copies drift apart, and
a reader who meets two versions has to work out whether they differ on purpose.

Read [wording.md](../../references/wording.md) before editing.

1. **Read the whole set before changing anything:** the documents around the one that changed, the pages above it,
   the README and the vocabulary, and the help text, contracts and code comments they describe.
2. **List what is said in more than one place.** Look for the same fact, since the words usually differ: "the page says
   why the stick wasn't made" repeats a rule elsewhere that the page explains every failure.
   List too each thing that goes by two words, and each word that means two things.
3. **Choose one home for each.** Prefer what is enforced or generated, such as a contract or help text, then the page a
   reader would open to find it. A vocabulary is the home of what a word means, and says it in full. How the thing
   behaves has its home on its own page.
4. **At each other place, ask what the reader needs there to go on.**
   - Nothing: delete it, once anything said only there, such as an example, is at the home. A rule that covers every
     page needs no mention on each.
   - To know that it exists: link to it, with words that say what they will find.
   - The fact itself, to follow the sentence they are in: keep those few words, and link for the rest.
5. **Where two copies disagree, find out which is true** before removing either. If it is a choice rather than a fact,
   ask the user. A design describes what is to be built, so it can differ from today's code and still be right.

Then follow each link you added or whose target you moved. Tell the user what you removed and where it is said now, and
which copies disagreed.
