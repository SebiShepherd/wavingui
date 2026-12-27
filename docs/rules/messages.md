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
| explains something | first the order below; at its end **`InfoTip`** beside the words it explains | what a term means |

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

## The icon: a notice has one, a toast has none

A notice comes in four tones of the same shape, and the icon tells them apart for
somebody who does not see the colour. It stands on the first line, where reading
starts. A toast has only one tone that is marked, the error, and marks it by the
thick edge that no other toast has; the sponsor chose that on 2026-12-26. In both
the words say it first. Whether an error toast should carry the icon as well is
open in <https://github.com/SebiShepherd/wavingui/issues/51>; until that is
answered, add none.

# An explanation that is too long

An order, not a choice. Take the first step that is enough, and only then the next.

1. **Leave it out.** What the screen shows anyway, what the title says, what nobody
   can do anything with. ("Every host name is possible" says that there is no
   rule.)
2. **Shorten it to one sentence.** Details of how it works inside go first.
3. **Say it when it matters.** What only counts after the action stands in its
   result, with the values of this case. ("Set this DNS record: A photos.example.com"
   in the result, not "you may have to set a DNS record" before it.)
4. **Link to the page that explains it**, where one exists or the explanation is
   longer than a few sentences. Beside the hint, never inside the text a field is
   described by: a screen reader reads that text without saying that it is a link.
5. **`InfoTip`**, for a few sentences only some people want, at the place where they
   want them. The last step, because most people never open it.

## What stays on the page at every step

It may be shortened, but not moved away before the action or behind a symbol:

- a limit or a form the input must have (size, file type, ending, length)
- a consequence that cannot be taken back or that replaces something
- a state that changes what works (paused, read-only, out of date)
- an error, and what to do about it
- a step the person has to take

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
- Leave out: <https://www.nngroup.com/articles/aesthetic-minimalist-design/>, "Every
  extra unit of information in an interface competes with the relevant units of
  information and diminishes their relative visibility".
- When it matters: <https://www.nngroup.com/articles/help-and-documentation/>, "it's
  challenging to remember the pushed information when it is not related to your
  immediate goals"; help on the task at hand is "less likely to be ignored".
- Link or symbol: <https://www.nngroup.com/articles/pop-up-adaptive-help/>, a small
  overlay keeps people where they are and suits short answers, a link suits "more
  context and in-depth information". No source ranks one before the other. The
  link comes first here because a page is written and kept right once.
- Two levels only work with "the right split" and when it is "obvious how users
  progress": <https://www.nngroup.com/articles/progressive-disclosure/>. The GOV.UK
  details component is for "information that only some users will need":
  <https://design-system.service.gov.uk/components/details/>.
- No link in a hint: <https://design-system.service.gov.uk/components/text-input/>.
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
