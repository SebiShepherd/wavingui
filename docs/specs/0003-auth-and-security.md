# Spec 0003: the auth frame and the security rows

Status: **derived, not separately approved.** The need comes from a sponsor
decision on SebiShepherd/wavingui#9 (2026-12-05): the same process gets one
pattern in every app, and Hikaru's design is taken as it is. WavingPanel needs a
sign-in frame and a security page; Hikaru already has both. The two pieces are
filed as wavingui#10 (the auth frame) and wavingui#11 (the security rows). No
design is invented here. The markup and classes are Hikaru's, generalised only
where Hikaru hardcoded its own words or data.

## What is lifted, from where

| Row | Kit export | Hikaru source | What became a prop |
| --- | --- | --- | --- |
| AS1 | `AuthShell` | `apps/web/src/app/auth/AuthShell.tsx` | The mark (`mark`, a brand `MarkPath`), the wordmark text (`wordmark`), the line at the foot (`foot`). Hikaru passes "HIKARU" and its tagline. |
| AS2 | `AUTH_CARD` | the same file | Nothing: the class string the forms sit in. |
| SC1 | `SettingsCard` | `apps/web/src/app/settings/platform/SecuritySection.tsx` | Icon, title, description, body. With an icon, as the sessions and passkeys cards; without, as the password card. |
| SC2 | `RowList` | the same file, the sessions and passkeys `ul` | The accessible name (`label`). |
| SC3 | `Row` | the same file, each `li` | Primary label, secondary label, badges, detail line, trailing action, and children that replace the row for an edit in place (the passkey rename). |

The rows render the sessions (device, browser, a "This device" badge, address
and last activity, a ghost "Sign out" on every session but the own one) and the
passkeys (name, reach and date added, rename and remove) exactly as Hikaru
does. Data, Better Auth and every mutation stay in the product.

## Deviations from Hikaru's markup

- The passkey `li` has `gap-y-2`, the session `li` `gap-y-1`. `Row` uses
  `gap-y-1` for both. Both children of the row are `flex-1` with a zero basis,
  so the row never wraps and the vertical gap is never drawn.

## Not in this change

Hikaru switches to the kit versions in its next packet, not here. Until then the
two copies are identical by construction and Hikaru's sign-in baseline is what
proves the switch changed nothing.

## Changed in v0.6.3

`Row`: in a list narrower than 384px (`@sm`) the action takes its own line
under the labels. Beside them it squeezed a session's browser, device and
detail into a five-line column while the own session, without an action, read
on one line (WavingPanel runs mxb6omim and mxbahkxl, wavingui#27). From 384px
the action stays at the end of the row, as in Hikaru.

## Changed in v0.7.0

`Row` takes `leading` (a kind tile), `trailing` (a status that keeps to the
first line) and `actionAlign` (`end` puts the narrow action line at the right),
for WavingPanel v2 R1 (spec 0007, KG2). Without them a row renders as before.
