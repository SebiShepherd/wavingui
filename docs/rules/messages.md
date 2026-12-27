# Which message goes where

Every product puts the same kind of message in the same place. Go down the list
and stop at the first line that fits.

| The message | Its place | Example |
|---|---|---|
| belongs to one field: what it takes, or what was wrong with it | **text at the field** (`FIELD_HINT`; an error in `text-sm text-danger`, `role="alert"`) | "With an ending such as .html or .css." |
| asks before something that cannot be taken back | **`ConfirmDialog`**, or a `Dialog` where the name has to be typed | "Delete this site?" |
| holds for the page as long as it is open | **`Notice`** without a `role` | "This site is bound to a repository, so its files can only be downloaded here." |
| is the result of an action, and the page shows the result itself | **nothing** | a row that is gone from the list, a switch that has moved |
| is the result of an action, and it can be undone or is only good to know | **`Toast`** (`useToast`) | "3 tickets moved to trash. Undo" |
| is the result of an action, and it has steps, a next step, or a failure whose words are needed while putting it right | **`Notice`** with `role="status"`, a failure with `role="alert"`, beside what was pressed | "The name was not changed. A file with this name is already there." |
| explains something nobody misses who never reads it | **`InfoTip`** beside the words it explains | how the DNS record is set |

One notice at a time where that is possible: each further one takes attention
from the rest.

## The four tones of a notice

| Tone | When | Example |
|---|---|---|
| `info` | something holds here that the page does not show by itself | "This site is read-only, because it comes from a repository." |
| `success` | an action came to its end, and the page does not show it | "The site is bound to example/photos." |
| `warning` | nothing has failed yet, but something should be known or done | "The service has not answered for five minutes. Changes are not saved until it is back." |
| `danger` | an action failed or was refused | "The name was not changed. A file with this name is already there." |

The words carry the message, the colour only repeats it: whoever does not see the
colour has to miss nothing (WCAG 1.4.1).

## What never stands behind a symbol

Assume that nobody opens it. So these stay on the page:

- a limit or a form the input must have (size, file type, ending, length)
- a consequence that cannot be taken back or that replaces something
- a state that changes what works (paused, read-only, out of date)
- an error, and what to do about it
- a step the person has to take

Behind the symbol may go: how something works inside, where a value comes from,
what a term means, why something is asked. First try to shorten the text: a hint
is one short sentence, and what only matters after the action is said after it.
A few sentences behind the symbol, no link and no control.

## What a machine checks

- `node node_modules/@wavingeye/ui/tools/check-kit-copies.mjs` fails a message box
  a product draws itself from a wash, corners and padding. A box that has to stay
  for a while is a dated exception named `Notice`.
- Distances need no check in a product: field and notice bring their own.

Whether a text is a limit or a background is for the person who writes it and the
one who reviews it.

## Sources

Read 2026-12-27. The full research: `docs/research/type-help-and-notices.md` and
spec 0009 in the kit's repository.

- <https://www.nngroup.com/articles/info-tips-bad/>: "assume that most users will
  never see the info tip"; not for "Constraints or rules", "Form-field
  limitations", "Legal agreements", "Complex instructions".
- <https://carbondesignsystem.com/components/tooltip/usage/>: "do not include
  pertinent information for the user to complete their task"; and
  <https://carbondesignsystem.com/components/toggletip/usage/>: opened by a click,
  "remains actively open until a user dismisses it".
- <https://design-system.service.gov.uk/components/text-input/>: "Keep hint text to
  a single short sentence".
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
