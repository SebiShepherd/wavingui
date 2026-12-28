# Research: type sizes, hidden help, and the message box

## Question

Three questions the sponsor raised on WavingPanel on 2026-12-27:

1. Which font sizes do design systems use for body, secondary text, hints,
   labels and tables, on a laptop and on a phone? What does WCAG 2.2 demand, and
   what do readability studies say about small text? rem or px? This is T8 of
   spec 0001, which was postponed.
2. May the explanation of a field move behind an info symbol? What may be
   hidden, and what has to stay visible?
3. Which box do design systems give a message that belongs to the page, such as
   "these files are read-only", and what distance does it keep?

## Would overturn

1. The systems use sizes between 12 and 14px (12.5, 13, 13.5) for text people
   read. Then today's sizes are common practice.
2. Research shows that people open an info symbol as readily as they read a
   visible hint. Then hiding is a question of taste.
3. The systems have no box for a standing message, only for results. Then the
   grey line is the common form.

Method: read on 2026-12-27 from the page or source file named at the foot, none
from memory. Values that are not in a source say so.

## 1. Type sizes

| System | Body in a product | Hint, helper text | Label | Smallest step and what it is for | Phone |
|---|---|---|---|---|---|
| GOV.UK [1][2] | 19/25 | 19 | 19 | 16/20, "sparingly" | the same; v6 raised small screens "improving legibility and accessibility" |
| USWDS [3] | "at least an effective size of 16px" | 17 | 17 | smaller "sparingly for special purposes (like headings, captions, photo credits, footnotes, data tables, or specialized UI elements)" | same |
| Primer [4][5] | 14/20 | 12/16 | 14 | 12: "Use it for single-line scenarios, as the small sizing doesn't pass accessibility requirements" | same |
| Carbon [6] | 14/18, long text 14/20 | 12/16, or 14/18 in the larger set | 12/16, or 14/18 | 12 | same |
| Atlassian [7] | 14/20 | 12/16 | 12/16 | 12 | same |
| Material 3 [8] | 14/20, large 16/24 | 12/16 | 12 to 14 | 11/16 | same |
| Apple HIG [9] | iOS 17pt, macOS 13pt | no value | no value | minimum iOS 11pt, macOS 10pt | iOS larger than macOS |

- **Steps, not in-between sizes.** Nobody uses 12.5, 13.5 or 14.5. The four web
  systems with a 14px body share 12, 14, 16 and then titles. Overturn criterion
  1 is not met.
- **They disagree on the hint.** Carbon, Atlassian, Primer and Material set it in
  12, GOV.UK and USWDS in the size of the body. Primer publishes against its own
  step: 12 with a 16px line only for a single line, for accessibility.
- **WCAG 2.2 sets no minimum size.** It asks for contrast of 4.5:1 [10], text
  that can be scaled to 200% without loss [11], reflow at 320px [12] and room
  for wider text spacing (`field-spacing.md`). At level AAA a line has at most 80
  characters and a line height of 1.5 [13].
- **Vision science gives a threshold.** Reading speed falls sharply below a
  critical print size, "a consensus value for the critical print size for
  normally sighted readers is 0.2° x-height", between 0.15° and 0.3° by person
  [14]. Instrument Sans has an x-height of 0.516em (measured in Chromium). At
  50cm from a screen of 96dpi that makes 12px 0.19° and 14px 0.22°. At the 71cm
  CSS assumes for a pixel [15] it is 0.13° and 0.15°. So 12px lies under the
  threshold at every usual distance, and a person who wants to read it leans in,
  as the sponsor did. 14px reaches it at 50cm.
- **Lighthouse** counts text under 12px as illegible on a phone [16].
- **rem.** GOV.UK, Atlassian and Primer write rem so that a larger default size
  in the browser is followed [1][5][7]. Zoom works with px as well, so WCAG does
  not demand rem.
- **Line length.** Primer "around 80 characters or less" [5], USWDS 45 to 90
  [3], WCAG 1.4.8 at most 80 (AAA) [13].

## 2. Help behind a symbol

- **Most people do not open it.** NN/g: "a good rule of thumb is to assume that
  most users will never see the info tip" [17]. Overturn criterion 2 is not met.
- **It is not a way to tidy up.** "Info tips are not a catch-all solution for
  decluttering the interface by sweeping essential content into a hidden layer"
  [17].
- **What may be hidden:** the meaning of a term, why something is asked, how data
  is used, where to find a value [17]. The encircled i is "a good fit for general
  information or nice-to-know guidance" [17].
- **What has to stay:** "Constraints or rules", "Form-field limitations", "Legal
  agreements", "Complex instructions" [17]. Carbon: "do not include pertinent
  information for the user to complete their task. Use helper text that is always
  visible" [18]. GOV.UK: "Do not use the details component to hide information
  that the majority of your users will need" [19].
- **A visible hint is short.** GOV.UK: "Keep hint text to a single short
  sentence" and not "anything that's longer than a short, simple sentence",
  because a screen reader reads all of it with the field [20].
- **Click, not hover.** A tooltip on hover is "not normally available on
  touchscreens" [21]. A toggletip opens by click, tap or Enter and stays until it
  is dismissed [22]. WCAG 1.4.13 asks of anything that opens on hover or focus
  that it can be dismissed, hovered and persists [23]. Primer advises against
  both: "persist the content so it's always available" [24].

### How much explaining text at all

The sponsor asked on 2026-12-27 whether less text is better and wanted it tested.
A study of the same day answered: little standing text, not none.

- **Standing text is hardly read.** "At most 28% of the words during an average visit"
  [30], measured by log for the web in general. Microsoft: static text is read "only
  when they think they need to", and a text that has to be read belongs "on an
  interactive control" [31].
- **Help that helps beginners hinders experts.** 60 studies, 176 effects: d = 0.505 for
  beginners with much help, d = -0.428 for people with prior knowledge [32].
- **Standing warnings wear off**, after "only the second exposure" [33, abstract].
- **Against leaving out:** a format rule stated in advance "leads to significantly fewer
  errors" [34, abstract]; help pays in the complex and unfamiliar and in context [35];
  a disabled element has to say why [36].
- **Accessibility argues both ways:** "Too much information or instruction can be just as
  harmful as too little" [37].
- **Practice:** list pages of comparable administrative products carry 0 to 36 words of
  explanation, settings pages with irreversible or unfamiliar options 26 to 104,
  counted by hand on vendors' pictures and templates, to about 10%. What is usual,
  not what is good.
- No study was found that varies the amount of standing text on administrative
  software with trained users. For them the answer is an inference.

## 3. The message box

| System | Standing message | Result of an action | Kinds | Text colour | Distance |
|---|---|---|---|---|---|
| Carbon [25] | Callout: "highlight important information that loads with the contents of the page", cannot be dismissed, info and warning only | Inline notification | info, success, warning, error | default text | nicht belegt |
| Primer [26] | Banner: "Highlight important information" | Banner: "Provide feedback after a user action" | info, success, warning, critical | default text | nicht belegt |
| USWDS [27] | Alert | Alert | info, success, warning, error, emergency | default text | 16px above |
| GOV.UK [28] | Inset text, "very sparingly"; Warning text | Notification banner | by component | default text | 20px, 30 from tablet, above and below |
| Atlassian [29] | Section message, "alert users to a particular section of the screen" | Flag | info, success, warning, error, discovery | default text | nicht belegt |

- All five have a box for a standing message. Overturn criterion 3 is not met.
- Three of five use one component for both jobs, with the same four kinds.
- Each shows the kind by an icon and a tinted ground and keeps the words in the
  normal text colour.
- Use few: Primer allows one banner on a page [26], GOV.UK says it is "less
  effective if it's overused" [28].
- **Toasts.** Carbon and Atlassian put an icon in every toast, Polaris in the error
  by default, Material's snackbar in none and knows no error [38]. None of them
  marks an error by an edge alone. For WCAG 1.4.1 the words are enough [39].
- Success only "if the success is not easily apparent in the UI" [26].

## Not verified

- Rello, Pielot and Marcos, "Make It Big!" (CHI 2016) is quoted by others for 18pt
  as the most readable size on screens. The paper could not be opened as text
  here, so nothing rests on it.
- The angle on a phone depends on the device and on the hand, and was not
  measured.
- The figures at 50cm assume 96dpi. A laptop with a denser scaling setting
  paints smaller.
- No source compares a visible hint with an info symbol in an experiment. NN/g
  reports its rule of thumb without numbers.

## Sources

All read 2026-12-27.

1. https://design-system.service.gov.uk/styles/type-scale/
2. https://design-system.service.gov.uk/styles/paragraphs/
3. https://designsystem.digital.gov/components/typography/ and `dist/css/uswds.min.css` of @uswds/uswds 3.14.0 (1.06rem)
4. https://unpkg.com/@primer/primitives@11.10.1/dist/css/functional/typography/typography.css
5. https://primer.style/product/getting-started/foundations/typography/
6. https://carbondesignsystem.com/elements/typography/type-sets/
7. https://atlassian.design/foundations/typography and `label.compiled.css`, `message.compiled.css` of @atlaskit/form 18.3.9
8. https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-typescale.scss
9. https://developer.apple.com/design/human-interface-guidelines/typography
10. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
11. https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
12. https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
13. https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html
14. Legge and Bigelow, "Does print size matter for reading?", Journal of Vision 2011, https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264
15. https://www.w3.org/TR/css-values-4/#reference-pixel
16. https://developer.chrome.com/docs/lighthouse/seo/font-size
17. Kaplan, "Why So Many Info Tips Are Bad", NN/g, 2026-01-23, https://www.nngroup.com/articles/info-tips-bad/
18. https://carbondesignsystem.com/components/tooltip/usage/
19. https://design-system.service.gov.uk/components/details/
20. https://design-system.service.gov.uk/components/text-input/ ("Hint text")
21. https://www.nngroup.com/articles/tooltip-guidelines/
22. https://carbondesignsystem.com/components/toggletip/usage/
23. https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
24. https://primer.style/product/components/tooltip/guidelines/ ("Alternatives to Tooltips")
25. https://carbondesignsystem.com/components/notification/usage/
26. https://primer.style/product/components/banner/guidelines/
27. https://designsystem.digital.gov/components/alert/ and the css of 3
28. https://design-system.service.gov.uk/components/inset-text/, `warning-text/`, `notification-banner/`
29. https://atlassian.design/components/section-message/usage
30. https://www.nngroup.com/articles/how-little-do-users-read/
31. https://learn.microsoft.com/en-us/windows/win32/uxguide/text-ui
32. https://d-nb.info/1398457086/34 (Tetzlaff et al. 2025)
33. https://doi.org/10.1145/2702123.2702322 (2015)
34. https://doi.org/10.1016/j.intcom.2010.08.001 (2011)
35. https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf
36. https://designsystem.digital.gov/components/form/
37. https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html
38. Carbon `_toast-notification.scss`, `flag.js` of @atlaskit/flag, https://raw.githubusercontent.com/Shopify/polaris/main/polaris-react/src/components/Frame/components/Toast/Toast.tsx, https://github.com/material-components/material-components-web/blob/master/packages/mdc-snackbar/README.md
39. https://www.w3.org/WAI/WCAG22/Techniques/general/G14
