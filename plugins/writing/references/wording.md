# Wording

Write what the reader should know or do. When a sentence is wrong, put it aside and answer that again, rather
than swapping the word that was wrong: "something half loaded is never left in use" became "something that had
partly arrived wasn't used", which drops the *never* and still doesn't say what happens. If there is no answer,
delete the sentence.

Ask of each sentence:

- **What is it?** Say what the thing is. State a limit as what is, too: "it doesn't offer a folder from Windows" became
  "the computer that offers a folder runs Linux". What a thing isn't has no end, so a list such as "What it does not do"
  leaves the reader guessing about everything that isn't on the list. Use a negative for what the reader would otherwise
  get wrong, at the point where they would get it wrong, as in "the remote computer has no internet connection".
- **What happens, and when?** Absolutes and selling words assert without saying. "Rescue writes only what the
  operator confirmed" becomes "The operator confirms what is written before rescue writes it". An absolute can
  stay where it is the exact rule and something enforces it.
- **Who does it, and to which thing?** Name them. "The network went away" could be a pulled cable or a closed
  program.
- **What else could it mean?** You know what you meant, so look for the reading that you didn't: "replace a secret that
  you find" could mean to take the secret out of the file, or to have it revoked. Reword until one reading is left. A word
  that stands for another, such as *it*, *that* or *the other*, has a second reading where a second thing before it fits:
  repeat the name there, and keep the word where only one thing fits.
- **How could it?** Check each promise against what the system does today.
- **Could someone who wasn't here say it back in their own words?** Short sentences can still need decoding.
- **What does it tell the reader that they didn't know?** A sentence about the document, or one that repeats what
  was just said, tells them nothing: "I needed a device" and then "the device worked".
- **Is it settled?** Nobody can build from an open item, in a proposal or anywhere else. Ask the user, and write
  what they decide.
- **Will it still be so next year?** Anything worth writing down in the repository is evergreen. Proposals are the
  one exception, since they describe a change to come. The rest, such as status, history and plans, belongs in the
  pull request.

## Vocabulary

People who take a word differently build different things, so a project canonizes each word it uses in a sense of its
own. The word gets one entry in the `vocabulary.md` beside the project's designs, in bold, which says in full what it
means there:

```markdown
- **Stick**: a USB drive the writer writes. It starts the machine into rescue.
```

- Add the entry when you first need the word, and the file with it if there is none. A word in its everyday sense
  needs no entry.
- Call the thing by that word everywhere, in contracts and code too. Where a thing goes by two words, or a word means
  two things, choose, and change every use.
- Link to the entry where a reader first needs it. If another project's vocabulary has the word, link to that one.
