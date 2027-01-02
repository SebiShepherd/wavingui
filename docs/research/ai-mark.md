# Research: one recognisable mark for functions that use AI

## Question

Issue #96, raised by the sponsor on 2027-01-02. In Google's apps a person sees
at once which functions come from Gemini. Products that use this kit should have
the same: one mark for a function that uses AI, equal in every product.

1. How do others mark it, and when do they say not to?
2. What do accessibility rules and the EU AI Act demand, also of an internal tool?
3. Which functions carry the mark?
4. What belongs to the brand and what to the kit?

This is research. Nothing here is decided, and nothing in the kit changes.

## Would overturn

1. The vendors share one sign that people read as "AI" without a word. Then the
   kit takes that sign and no word is needed.
2. The law prescribes a sign. Then the choice is made.
3. Studies show that a mark does harm in working software. Then the mark should
   be as rare as the law allows.

None of the three was met. The second comes closest: the EU offers a sign, and
its use is optional.

Method: every page was read on 2027-01-02 as the text its server sends, none from
memory. Quotations are exact. What was only seen in a search result is not used.
Drawings and videos on those pages were not seen, so a statement about how
something looks rests on the page's own words.

## 1. How others mark it

| System | What carries the mark | Its own rule |
|---|---|---|
| IBM Carbon [1] | a word, "AI", as a small label that opens an explanation; translated, "KI in German" | "The AI label identifies AI in the UI" |
| Google [2] | a sparkle beside the function's own icon; "Nearly 100 Google system icons include an AI Sparkle." | "Icon placement, additional text, labels, and the overall purpose of the app all matter." |
| Atlassian [3][4][5] | a sparkle in the icon, its own colours while it generates, black buttons in light and white ones in dark | "Pair Rovo icons with a clear label, so that it’s easy to understand." |
| Microsoft [6][7] | the product name in the action ("Summarize with copilot") and a sentence at the result | "Add AI notices and disclaimers with each output that clearly express AI-generated content may be incorrect." |
| Apple [8] | no sign of its own for other people's apps | "Clearly identify when and where you use AI." |
| GitHub [9] | the name; the separate logo and the mascot head were withdrawn | "The Copilot mascot head was retired in early 2026" |

What follows from it:

- **A word is the common part.** Carbon uses nothing else, Atlassian asks for one
  beside the icon, Google counts labels among what matters, Microsoft writes a
  sentence.
- **The sparkle is widespread and weak alone.** Nielsen Norman Group showed the
  bare icon to 107 people: "no one attributed the concept of “artificial
  intelligence” to the icon" [10]. That was in 2024. Google's own researchers
  report the opposite for their products: "users definitely recognize that the
  Sparkle signifies AI features in Google products" [2], from 2,000 people in
  eight countries, without publishing figures. Both can be true: a sign is
  learned where it is used everywhere. Google names the price itself: "Ubiquity
  leads to a lack of specificity" [2].
- **A star with four points is close to one vendor.** Google writes that "Gemini’s
  own logo is thoughtfully constructed from the negative space of four adjoining
  circles" [11], which is such a star. A mark that stands for AI and not for a
  vendor should keep away from it.
- **A vendor's sign does not last.** GitHub withdrew two within about a year [9].
  Microsoft's terms say "Don’t use Microsoft’s logos, icons, or designs, in any
  manner." [12]. So no vendor's logo is a candidate.

### When not to use it

- "Don’t use the AI label as decoration." [1]
- "The AI label is not a UI icon and should not be used with buttons or other
  call-to-actions to trigger an AI action" [1]. Atlassian and Google do the
  opposite and mark the action. Carbon's reason is its own: its label is itself a
  button that opens an explanation.
- "Don’t use the generative border as decoration or to make a feature feel more
  prominent." [4]
- "Never use them as gradients, tints, or decorative fades." [3], about the
  colours. Google and Carbon do use gradients, so this is taste.
- Carbon removes the mark once a person has replaced the content: "when the
  content is overridden by the user, the AI presence styling is removed" [1].
- Nielsen Norman Group expects the need to end: "We won’t need to denote AI-driven
  elements with sparkles" [10].

## 2. Accessibility

These are success criteria of WCAG 2.2. Whether a product must meet them by law
depends on the product; the kit holds itself to them already.

| Criterion | Text | What it means for the mark |
|---|---|---|
| 1.4.1, A [13] | "Color is not used as the only visual means of conveying information" | an own colour alone is not enough, a shape or a word has to say it too |
| 1.1.1, A [14] | "All non-text content that is presented to the user has a text alternative that serves the equivalent purpose" | a sign without a word needs one for a screen reader |
| 1.4.11, AA [15] | "Parts of graphics required to understand the content" need "at least 3:1" | holds for the sign and for the frame of a label |
| 1.4.3, AA [16] | "a contrast ratio of at least 4.5:1" | holds for the letters, also at 12px |
| 2.5.3, A [17] | "the name contains the text that is presented visually" | if a button shows "KI", its spoken name contains "KI" |
| 2.2.2, A [18] | motion that "lasts more than five seconds" beside other content needs "a mechanism for the user to pause, stop, or hide it" unless it is essential | an edge that moves while an agent works needs a stop or a still form |

## 3. The EU AI Act, Article 50

Regulation (EU) 2024/1689 [19]. This is a reading of the text and of the
Commission's guidelines, not legal advice.

**From when.** "Article 50 of the AI Act applies as from 2 August 2026" [20]. One
part has more time: providers whose system was on the market before that day
"shall take the necessary steps in order to comply with Article 50(2) by 2
December 2026" [21]. Both days have passed.

**What it demands, and of whom.**

| Paragraph | Who | What |
|---|---|---|
| 50(1) | the provider of a system people interact with | "the natural persons concerned are informed that they are interacting with an AI system, unless this is obvious" [19] |
| 50(2) | the provider of a system that generates content | marking in a machine-readable format. Not a visible mark |
| 50(4) | whoever uses the system | disclosure of deep fakes, and of text published on matters of public interest, unless a person has reviewed it and answers for it |
| 50(5) | both | "in a clear and distinguishable manner at the latest at the time of the first interaction or exposure" [19] |

**An internal tool.** It is not exempt as such. The guidelines name as a provider
a company that "has developed an interactive AI system (e.g. chatbot) in-house
and puts it into service in the Union for its own use" [22, point 11]. But they
list as an example of the obvious case "An internal employee-facing assistant for
properly trained staff who is AI literate and aware that they are using AI systems
for internal organisational purposes" [22, point 45]. The exception "should be
interpreted restrictively" [22, point 45]. So inside a company, with people who
know it, the visible mark is most likely good practice and not an obligation.

**Where customers meet it,** it is an obligation. The guidelines name "AI chatbots
embedded in online platforms or assistance support tools (helpdesks)" as not
obvious [22, point 45]. An answer an employee has checked and sent is different:
outputs are out "unless those AI outputs have been properly reviewed and sent by
humans" says the sentence that puts mixed services in scope [22, point 30].

**An agent** has to say two things: agents must "disclose both their artificial
nature and the person on whose behalf they are acting" [22, point 31].

**What form.** None is prescribed: it "does not specify any particular disclosure
technique" [22, point 34]. The guidelines recommend words first and a sign to
"complement textual disclosures", and say of one sign across all services of a
provider that "such indicators can significantly reduce cognitive burden and
increase recognisability" [22, point 37]. That supports the sponsor's idea
directly. Not enough alone are "generic references to ‘assistant’" and a general
sentence such as "Services on this website use AI" [22, point 38].

**The EU's own sign.** Since 2026 there is a free set: the letters "AI" on a round
ground, alone or with "generated" or "modified" [23]. "The use of these EU icons
is optional" [23]. They are made for published content under 50(4). Their test
found that "performance improved across all measures when the basic icon was
accompanied by a text label" [23]. The files hold English words only.

### Obligation and taste

- **Obligation where customers meet an AI:** it is said clearly, at the start, in
  an accessible form. For an agent also for whom it acts.
- **Obligation under WCAG, where it applies:** not by colour alone, contrast, a
  text alternative, a name that contains the visible word.
- **Good practice:** the same mark everywhere, and a word with every sign.
- **Taste:** which sign, which colour, whether anything moves.

## 4. Which functions carry it

The left column answers the issue's question, the right one says on what.

| Function | Carries it | Rests on |
|---|---|---|
| An agent that acts | yes, at its name, with the person it acts for | [22, point 31]; Atlassian: "Make it clear when AI is acting and on whose behalf" [24] |
| A text a model wrote | yes, at the text, until a person takes it over | Carbon [1] |
| A button that starts either | yes, in words or with the sign | Atlassian "to mark AI-powered moments across our apps, from actions in toolbars and menus" [5]; Carbon disagrees |
| A page that is AI throughout, a chat | once, at its head | Carbon: a broad label "When the user doesn’t need to act on AI at an instance level." [1] |
| A model that sorts or rates in the background | open | Carbon would mark it. Article 50(1) does not reach "backend decision-support systems where the user only sees the AI output" [22, point 31] |
| A script, a rule, a fixed schedule | no | the guidelines exclude "simple non-AI automated response mechanisms" [22, point 30] |

Two questions no source settles. Does the mark stay when a person changed one word
of the text? Carbon removes it when content is replaced, the EU set has a sign for
"modified". And does a label lower trust? In one experiment with 3,861 people
"explicit AI labeling of a news article about a proposed public policy reduces its
perceived accuracy" [25]. That was news, not software for work.

## 5. Brand and kit

- **The brand repository** is the better home for a drawn sign, if there will be
  one: its geometry, its smallest size, its forms in one colour. It generates every
  mark from parameters already and owns the names of colour roles. It would also
  hold the sentence that the sign stands for AI and for no vendor.
- **The kit** holds the component: the label or the sign with its word, the agent's
  place in a row of people, the state while it works, the accessible name, and the
  translated word in `labels`.
- **With direction A there is nothing to draw,** and the brand repository has no
  part in it.
- **No new colour.** `docs/rules/theme.md` allows one accent and three status
  hues and rejects gradients. A product may also replace the accent, so a fixed
  violet for AI could meet a violet product. All three drafts use the text colour,
  which a product cannot replace.

## 6. Three directions, as rough drafts

Drawn from the kit's real parts (`Card`, `Button`, `Avatar`, `Person`) with
invented content, light and dark, and at phone width. Every draft shows the same
five places: a button, a text by a model, an agent at work, an agent in a history,
and a nightly backup that carries no mark because no AI is in it.

**A. The word.** A small framed "KI", "AI" in English, everywhere the same.

![Direction A](../design/mockups/ai-mark-word.png)

- For: understood without learning, as Carbon and the EU set do it. Nothing to
  draw, no vendor near it.
- Against: the quietest of the three, and it has to be translated.

**B. An own sign with the word.** Two plain diamonds, a large and a small one,
where a function would have its icon. The word stands in the text.

![Direction B](../design/mockups/ai-mark-sign.png)

- For: nearest to what the sponsor described. It keeps the outline of a sparkle,
  one large and one small shape, without the star of four points.
- Against: the sign says nothing until it is learned, so the word has to stay.
  The diamonds are a first idea and were shown to nobody.

**C. An own surface.** What AI does stands on the colour of the text, black in
light and white in dark: the button, the tile of an agent, a line beside its text,
an edge while it works. People stay round, the agent is square.

![Direction C](../design/mockups/ai-mark-surface.png)

- For: seen from afar, also in a long list. Atlassian does it "to visually
  distinguish Rovo actions from regular UI" [3].
- Against: the black button competes with the blue primary one, and it would be a
  sixth button variant, which `docs/rules/theme.md` calls a decision of its own.

At phone width:

![All three at phone width](../design/mockups/ai-mark-phone.png)

The sign and the letters measure at least 15:1 against the card they stand on in
both themes, and 6:1 in the avatar and the icon button of direction B.

**Which one.** Carbon, Atlassian, Nielsen Norman Group and the EU's own test all
want the word, so A is the part all three share, and it would be enough. B and C add recognition at a glance
and cost a sign to learn or a button variant. This weighing is the author's; no
source compares the three. They can be combined: A for texts, the square tile of
C for agents.

## Not verified

- No draft was shown to a person. Whether the diamonds are read as AI, or as
  anything, is unknown.
- No register was searched for the diamonds. That has to happen before a sign is
  adopted.
- No study was found that compares a word, a sign and a colour inside working
  software. [10] tested a bare icon, [25] news.
- Google publishes no rule on when not to use the sparkle that could be found, and
  no figures for [2].
- Microsoft's design system pages sent no readable text. What stands here comes
  from its guidance for builders.
- Who counts as the provider when a product calls another company's model, and what
  50(2) then asks of a text sent to a customer, was not settled. A lawyer should
  answer it before customers meet an agent.
- Whether national law adds anything, and the code of practice itself, a PDF, were
  not read.

## Sources

1. IBM Carbon, AI label, guidelines: https://www.carbondesignsystem.com/building-blocks/core/components/ai-label/guidelines (read 2027-01-02)
2. Google Design, AI sparkle research: https://design.google/library/ai-sparkle-icon-research-pozos-schmidt (read 2027-01-02)
3. Atlassian, Rovo UI, color: https://atlassian.design/rovo-ui/color (read 2027-01-02)
4. Atlassian, Rovo UI, generative border: https://atlassian.design/rovo-ui/generative-border (read 2027-01-02)
5. Atlassian, Rovo UI, icon: https://atlassian.design/rovo-ui/icon (read 2027-01-02)
6. Microsoft, creating a dynamic UX for generative AI: https://learn.microsoft.com/en-us/microsoft-cloud/dev/copilot/isv/ux-guidance (read 2027-01-02)
7. Microsoft, responsible AI for agent design: https://learn.microsoft.com/en-us/agents/design-guidelines/responsible-ai (read 2027-01-02)
8. Apple, Human Interface Guidelines, generative AI: https://developer.apple.com/design/human-interface-guidelines/generative-ai (read 2027-01-02)
9. GitHub, brand identity, Copilot: https://brand.github.com/brand-identity/copilot (read 2027-01-02)
10. Nielsen Norman Group, the sparkles icon, published 20 September 2024: https://www.nngroup.com/articles/ai-sparkles-icon-problem/ (read 2027-01-02)
11. Google Design, Gemini's visual design: https://design.google/library/gemini-ai-visual-design (read 2027-01-02)
12. Microsoft, trademark and brand guidelines: https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks (read 2027-01-02)
13. WCAG, use of color: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color (read 2027-01-02)
14. WCAG, non-text content: https://www.w3.org/WAI/WCAG22/Understanding/non-text-content (read 2027-01-02)
15. WCAG, non-text contrast: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast (read 2027-01-02)
16. WCAG, contrast (minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum (read 2027-01-02)
17. WCAG, label in name: https://www.w3.org/WAI/WCAG22/Understanding/label-in-name (read 2027-01-02)
18. WCAG, pause, stop, hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide (read 2027-01-02)
19. Regulation (EU) 2024/1689, Article 50: https://eur-lex.europa.eu/eli/reg/2024/1689/oj (read 2027-01-02)
20. European Commission, questions and answers on Article 50, of 24 July 2026: https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act (read 2027-01-02)
21. Regulation (EU) 2026/1744, Article 111(4) as added: https://eur-lex.europa.eu/eli/reg/2026/1744/oj (read 2027-01-02)
22. European Commission, guidelines on Article 50, C/2026/6005: https://eur-lex.europa.eu/eli/C/2026/6005 (read 2027-01-02)
23. European Commission, EU icons for AI-generated content: https://digital-strategy.ec.europa.eu/en/policies/eu-icons-labelling-ai-generated-content (read 2027-01-02)
24. Atlassian, AI interaction guidelines: https://atlassian.design/rovo-ui/ai-interaction-guidelines (read 2027-01-02)
25. Wang, Sturgis, de Kadt, AI labeling and perceived accuracy, abstract only: https://arxiv.org/abs/2506.16202 (read 2027-01-02)

The WCAG texts [13] to [18] were read from the W3C's own source files at
https://github.com/w3c/wcag (read 2027-01-02), because w3.org refused the automated read.
