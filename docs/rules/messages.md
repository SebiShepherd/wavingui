# Which message goes where

Every product puts the same kind of message in the same place. Go down the list
and stop at the first line that fits.

| The message | Its place | Example |
|---|---|---|
| belongs to one field: what it takes, or what was wrong with it | **text at the field** (`FIELD_HINT`; an error in `text-sm text-danger`, `role="alert"`) | "At least 12 characters." |
| asks before something that cannot be taken back | **`ConfirmDialog`**, or a `Dialog` where the name has to be typed | "Delete this site?" |
| holds for the page as long as it is open | **`Notice`** without a `role` | "This calendar belongs to somebody else, so its entries can only be read here." |
| is the result of an action, and the page shows the result itself | **nothing** | a row that is gone from the list, a switch that has moved |
| is the result of an action, and it can be undone or is only good to know | **`Toast`** (`useToast`) | "3 tickets moved to trash. Undo" |
| is the result of an action, and it has steps, a next step, or a failure whose words are needed while putting it right | **`Notice`** with `role="status"`, a failure with `role="alert"`, beside what was pressed | "The entry was not moved. The room is taken at that time." |
| explains something | **the test below** decides whether it stands at all, and where | what a page is for, how something works inside |

One notice at a time where that is possible: each further one takes attention
from the rest.

## The four tones of a notice

| Tone | When | Example |
|---|---|---|
| `info` | something holds here that the page does not show by itself | "This calendar belongs to somebody else, so its entries can only be read here." |
| `success` | an action came to its end, and the page does not show it | "The calendar is connected to calendar.example." |
| `warning` | nothing has failed yet, but something should be known or done | "The connection has been down for five minutes. Changes are not saved until it is back." |
| `danger` | an action failed or was refused | "The entry was not moved. The room is taken at that time." |

The words carry the message, the colour only repeats it: whoever does not see the
colour has to miss nothing (WCAG 1.4.1).

## The icon: a notice has one, a toast has none

A notice comes in four tones of the same shape, and the icon tells them apart for
somebody who does not see the colour. It stands on the first line, where reading
starts. A toast has only one tone that is marked, the error, and marks it by the
thick edge that no other toast has; the sponsor chose that on 2026-12-26. In both
the words say it first. Whether an error toast should carry the icon as well is
open in <https://github.com/SebiShepherd/wavingui/issues/51>; until that is
answered, add none.

# Does an explanation belong on the screen?

Little standing text, not none. People read controls first and standing text only
when they think they need it, so a page lead is the worst place for a sentence that
matters. Put every explaining sentence through this test, one fact at a time: a
sentence with two facts is judged twice. Titles, labels, errors, results and live
status are not judged here.

0. **How often is this part of the page used by the person?** At least monthly:
   *frequent*. On first use, twice a year or only in a fault: *rare*. That is a
   property of the part, not only of the person: an expert on a form used twice a
   year is an occasional user there.
1. **Is it one of the kinds that stay?** A rule for what is about to be entered or
   chosen here; why a control that exists elsewhere is missing or blocked, and what
   is still possible; what has to be done somewhere else before this works. Then
   keep it, at that field or in place of that control, and only in the state where
   it applies. Done.
2. **Is it already said?** By a visible title, label, button, column, line or dialog,
   before the action. Then it goes. Done.
3. **What happens without it?** Finish the sentence: "Without it, somebody does or
   leaves out ..., and then ..." with a harm that can be observed: data lost,
   outsiders see something unintended, access lost or opened, work to repeat. "Does
   not know", "wonders" and "takes a detour" are no harm. If the sentence cannot be
   finished, it goes. On a rare part, a text that names a way on that is not visible
   there becomes a link.
4. **What does the harm cost?** High if one step on the same screen does not undo it,
   if outsiders see it, or if access or security is concerned: visible at the
   control or in the confirmation that causes it. Low: in the result.

Then ask whether a better label, button name, link or confirmation says it instead.

## Where it goes instead

| What it says | Its place |
|---|---|
| what an action causes | the button's name, its confirmation, or directly at the button |
| what just happened and what comes next | the result; the next step as a link |
| a rule for an entry | one short line at the field |
| why something is missing | where the control would be, only in that state |
| what the page is for | title and menu; the empty state on first use |
| how the system works, commands, repair | the documentation, linked from the page |

**There is no info symbol.** Assume that most people never open one: what matters
would be lost behind it, and what does not matter needs no place. Where a rare part
needs a way on, take a link in words. The kit had such a component on a branch and
took it out again, because no product needed it.

## What stays in any case

- labels, and rules for an entry
- what an error suggests to do
- what a deletion destroys, and whether it comes back
- why a control is missing or blocked
- a time limit where work can be lost, at the start of that work
- what is shown only once, such as a key or a code
- what has to be done outside the product before it works

A consequence never goes without an element that says it, and nothing that was moved
ends in something that opens on hover only.

## Trained and occasional users

The test is the same for both, with two differences: step 0, and the way on in step
3. Where most users are occasional, as in a customer portal, add one line of purpose
to each page and count "gives up or picks the wrong option" as harm. For people with
disabilities neither more nor less text is right in itself: short, relevant and
always available helps, hover-only hiding and missing consequences harm.

## How sure this is

- Well supported: rules for an entry belong at the field and visible (measured);
  people skip standing text and leads (measured for the web in general).
- An inference: that less standing text does not harm trained users of an
  administrative product. No study found tests exactly that.
- **A judgement without a source: "at least monthly" in step 0.**
- The test was tried on two sets of texts with blind raters, which agreed on 15 of 16
  in the second round. **The raters were AI agents of one family; whether two people
  agree has not been tried.**

## What a machine checks

- `node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs` fails a message box
  a product draws itself from a wash, corners and padding. A box that has to stay
  for a while is a dated exception named `Notice`.
- Distances need no check in a product: field and notice bring their own.

Whether a sentence passes the test is for the person who writes it and the one who
reviews it.

## Sources

Read 2026-12-27. The full research: `docs/research/type-help-and-notices.md` and
spec 0009 in the kit's repository.

On messages:

- <https://primer.style/product/components/banner/guidelines/>: "Highlight
  important information" and "Provide feedback after a user action"; one banner on
  a page; "Only use success messages if the success is not easily apparent in the
  UI".
- <https://carbondesignsystem.com/components/notification/usage/>: the callout
  "loads with the contents of the page" and "cannot be dismissed"; inline
  notifications "notify users of the status of an action"; toasts for "short
  messages" that "disappear after a few seconds".
- <https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html>: colour is not the
  only means of conveying information.

On explaining text:

- <https://learn.microsoft.com/en-us/windows/win32/uxguide/text-ui>: "users tend to
  read static text only when they think they need to"; to make sure that a text on an
  action is read, "place it on an interactive control".
- <https://www.nngroup.com/articles/how-little-do-users-read/>: measured by log,
  "users have time to read at most 28% of the words during an average visit".
- <https://d-nb.info/1398457086/34>, meta-analysis of 60 studies, 2025: beginners learn
  better with much help (d = 0.505), people with prior knowledge with little (d =
  -0.428).
- <https://doi.org/10.1145/2702123.2702322>, 2015, read as an abstract: the brain's
  response to a warning drops "after only the second exposure".
- <https://doi.org/10.1016/j.intcom.2010.08.001>, 2011, read as an abstract: stating a
  format rule in advance "leads to significantly fewer errors and trials".
- <https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf>: help
  pays in the complex and unfamiliar, and in context (45,000 players of games, not
  work).
- <https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html>: "Too much
  information or instruction can be just as harmful as too little".
- <https://www.gov.uk/service-manual/design/writing-for-user-interfaces>: "only add help
  text if user research shows that you need it".
- <https://www.nngroup.com/articles/info-tips-bad/>: "assume that most users will never
  see the info tip".
- <https://designsystem.digital.gov/components/form/>: "Explain why an element is
  disabled".
- <https://design-system.service.gov.uk/components/text-input/>: "Keep hint text to a
  single short sentence".
