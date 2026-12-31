# How much may a picture of the gallery differ from main

## Question

An update of a package merges when the checks are green, and one of them compares
the gallery's pictures. Which difference is the machine's, which is an icon somebody
redrew by a hair, and which is a fault?

## Findings

### Main drawn again, or pictures kept in the repository

Playwright: "Browser rendering can vary based on the host OS, version, settings,
hardware, power source (battery vs. power adapter), headless mode, and other factors.
For consistent screenshots, run tests in the same environment where the baseline
screenshots were generated"
(<https://playwright.dev/docs/test-snapshots>, read 2026-12-31).

So both sides are drawn in one job, on one machine, with one browser. Kept pictures
would need the same machine, and GitHub renews its own every few weeks: then every
picture differs at once, with no change here. They would also be 220 files that every
meant change renews.

### The machine

Measured on GitHub's `ubuntu-latest` on 2026-12-31, 220 views each time, main at
a60b644:

| Compared | Pairs | Views that differ |
| --- | --- | --- |
| the same code twice on one machine | 4 | 0 |
| the same code on two machines | 3 | 0 |

Not one pixel. The tolerance has nothing to do for the machine. It is there for
redrawn icons alone.

Another browser does move pixels. Playwright 1.66.0 brings one: drawn with it, 5 of 220
views differ from those of 1.64.1, all within the limits below. Drawn by the new
Playwright with the browser of the old one, none does. So both sides are drawn with
main's browser, and an update of Playwright is judged by what it changes here.

### An update against a fault

pixelmatch, which Playwright compares with, takes a `threshold`: "How different two colors
must be for a pixel to count as mismatched, from `0` to `1`"
(<https://github.com/mapbox/pixelmatch>, read 2026-12-31). Its default is 0.1,
Playwright's 0.2. Pixels that count, the largest number for an update and the smallest
for a fault. Twelve faults were planted; these are the smallest and the plainest:

| Change | Views | at 0.02 | at 0.1 | at 0.2 |
| --- | --- | --- | --- | --- |
| lucide 1.59 to 1.98, Tailwind, Vite and React's types | 10 | up to 21 | up to 7 | up to 5 |
| the words of a notice 3px too high, the fault of packet 0007 | 4 | 19021 | 14960 | 11407 |
| the same, 1px | 4 | 13721 | 11268 | 7376 |
| the caret of the split button is gone | 8 | 12 | 12 | 12 |
| a tick in grey and not in green | 4 | 25 | 23 | 0 |
| the sign between two folders is gone | 4 | 42 | 42 | 42 |
| the word in a key cap one step darker | 4 | 92 | 0 | 0 |
| the frame of the light button in its old, pale colour | 52 | 90 | 0 | 0 |
| a disabled button in blue and not in grey | 8 | 6974 | 0 | 0 |

No single number parts the two. At 0.02 a redrawn icon counts more than a missing
caret; at 0.1 a disabled button in the wrong colour does not count at all.

## What follows

Two limits, and a view has to keep both:

- at 0.1 at most 9 pixels, between the 7 of the update and the 12 of the caret
- at 0.02 at most 45 pixels, between the 21 of the update and the 90 of the pale frame

With both, all ten views of the update pass, and every view of every fault above is
red: 32 of the plain ones and 76 of the small ones. A picture of another size is red
whatever the limits say.

What this lets through: a change of nine strong pixels or fewer in one view, such as a
dot of 3 by 3. An icon that is redrawn by more than a hair is red, and somebody
looks at it.
