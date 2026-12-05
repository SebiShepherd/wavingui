# Spec 0004: the account menu, and two fixes the second product found

Status: **derived, not separately approved.** The need comes from a sponsor
decision on SebiShepherd/wavingui#9 (2026-12-05): the same process gets one
pattern in every app, and Hikaru's design is taken as it is. WavingPanel puts
sign-out in a labelled secondary button in its top bar, which the sponsor found
looks like every other button; Hikaru has identity and sign-out at the foot of
its rail, behind a menu. The two fixes are from WavingPanel run mxaqlnp5
(2026-12-05), filed as wavingui#16 and wavingui#17, and both apply to Hikaru
too because the markup is the same.

## What is lifted, from where

| Row | Kit export | Hikaru source | What became a prop |
| --- | --- | --- | --- |
| AM1 | `AccountMenu` | `apps/web/src/app/shell/AccountMenu.tsx` | The person (`person`: name, address, picture, through `personName` and `personInitials`), the second line of the trigger (`context`: Hikaru's active organisation), the items (`groups`: label, icon, `onSelect`, optional `checked`), the sign-out handler (`onSignOut`). `collapsed` and `defaultOpen` keep their meaning. |
| AM2 | `AccountMenuItem`, `AccountMenuGroup` | the same file, `MenuItem` and the organisation list | A group has an optional small capitals label ("Organizations"). Items with `checked` set are a choice between peers. |
| AM3 | four words in `Labels` | the same file | `account`, `accountOf`, `signedIn`, `signOut`: the only words the kit adds itself. |

The reasoning comes along unchanged: where a persistent left rail owns
navigation, it owns identity too (Linear, Notion, Vercel, Supabase, GitLab), and
sign-out is a labelled item with the LogOut icon rather than a bare door icon in
the chrome. Auth, the session cache, routing and the organisation header stay
in the product.

Hikaru's organisation switch is expressed as the first group:
`{ label: 'Organizations', items: organizations.map((o) => ({ label, icon: <Building2 />, checked: o.id === active, onSelect: () => switchTo(o.id) })) }`,
left out when there is only one organisation, as Hikaru does today. The trigger
shows the up and down chevrons when any item carries `checked`, the single
chevron otherwise, which is Hikaru's rule (more than one organisation) restated
on the data the kit sees.

## Deviations from Hikaru's markup

- **The panel goes through `AnchoredPopover`** instead of an absolutely
  positioned sibling (`docs/rules/menus.md`: one shared popover, one
  dismissal rule). Placement is Hikaru's: above the trigger, left aligned, the
  trigger's width when expanded and 224px (`w-56`) when collapsed, which puts
  it over the content beside the rail. The popover gained `side="above"` for
  this. The gap to the trigger is the popover's 8px, where Hikaru had 4px.
- **The panel wears `POPOVER`**, the kit's one menu appearance, so its radius is
  `rounded-card` where Hikaru wrote `rounded-field`.
- **Organisation items are `menuitemradio` with `aria-checked`.** Hikaru drew the
  tick for sight only. Arrow keys, Home and End cover both kinds of item.
- **The collapsed trigger carries the kit's `Tooltip`**, because it is then a face
  and nothing else (`docs/rules/icon-only-controls.md`), and a focus ring.
- **Focus moves to the first item a frame after opening**, because the popover
  is hidden until it has been measured and a hidden element cannot take focus.

## The two fixes

**wavingui#17, `Row` at narrow widths.** At 390px the primary label, the
secondary label, the badges and the action shared one line, and a long
secondary label folded into a column of three lines beside the others. Now the
label line wraps (`flex-wrap`, `gap-x-2 gap-y-0.5`), so a label that does not
fit moves whole onto the next line, and the row aligns to the top
(`items-start`), so the action holds the top of a taller row. From a list 384px
wide (`@sm`, a container query on `RowList`) the row centres again: Hikaru's
look, unchanged on wide screens. The list's width decides rather than the
window's, because a narrow column on a wide screen is the same case. Class
changes only.

**wavingui#16, the destructive confirm.** `ConfirmDialog` drew its destructive
action with `danger`, a wash: red text on a pale fill, the palest thing in a
frame whose every other primary action is a solid pill. The wash is right on a
screen at rest, where a solid red competes with the primary for the eye
(`src/Button.tsx` says so). Inside the dialog the destruction is exactly what
the surface asks for. Hikaru's own ConfirmDialog has the same wash, so this is
a change for both products. The pattern #16 points to, a destructive
confirmation drawn as a solid danger action, is what this adopts. So `Button` gains `danger-solid` (`bg-danger
text-surface`), used by `ConfirmDialog` and nowhere on a screen at rest. No
brand role names an ink on a danger fill; `surface` clears it in both themes
(5.5:1 light, 7.2:1 dark), and `gates/check-theme.mjs` now holds that pair to
4.5:1 so a change to either role cannot silently break it.

## Not in this change

Hikaru switches to the kit's `AccountMenu` in its next packet, not here, and
picks up the two fixes with the kit version it pins. WavingPanel replaces its
top bar button with the menu in its own packet.

## Added in v0.5.1: one operator

From WavingPanel#24 (sponsor, 2026-12-05): in a product with exactly one
operator the initial names nobody, so `AccountMenu` takes an optional `glyph`
that stands in the circle instead of the initials (a person glyph there). The
collapsed menu's top line falls back to `context` when there is no address,
so it says which passkey the session came from rather than only "Signed in".
Hikaru passes an address and no glyph and is unchanged.

