# Design Notes: THREAD & FORM

**Name:** Leon IV N Kiat-ong **Section:** IDA4

## 1. Target Audience
Students and young professionals in Metro Manila, aged roughly 18 to 35, who want smart everyday clothes without spending long on choices or money on pieces they rarely wear. They browse mostly on phones, so every page was tested at 360 px as well as 768 px and 1366 px.

## 2. Persuasive Goal and Elements
**Goal:** get visitors to follow a 4-step checklist and build a small, mix-and-match wardrobe. **Visitor benefit:** less time deciding, fewer wasted purchases, and clear sizing. Both are stated in the first screen of `index.html`.

| Persuasive element (Captology) | Where it appears |
|---|---|
| Reduction: a big task becomes four small steps | Home "How it works"; Journal checklist |
| Tunnelling: a guided path from idea to product | Checklist steps link to Men, Women, Shop and Size guide |
| Self-monitoring: visitors see their own progress | Checklist progress bar (saved in the browser); bag progress bar toward free shipping |
| Credibility through transparency | Size table, FAQ, visible email, honest "demo" notices on the bag and checkout, shipping cost shown before checkout |
| Tailoring: pick your own starting point | "Choose your starting point" tiles, filters on Shop |

Action-oriented calls to action appear on every main page, for example "START THE 4-STEP CHECKLIST", "FIND YOUR SIZE", "SHOP THE ESSENTIALS" and "SEND MESSAGE".

## 3. Accessibility Findings (POUR)
- **Perceivable:** Body text is 16 px. Measured contrast ratios: body text on page 13.4:1, grey text 7.2:1, white on button 7.0:1, links 7.5:1 (all above 4.5:1). Every image has alt text, and the chart has a data table as a text equivalent. *Finding:* the first draft used a light sage for small labels at about 3.4:1, so it was darkened to 7.2:1.
- **Operable:** Everything works with the keyboard; a skip link jumps to the content; focus shows a 3 px outline; the mobile menu is a real button with `aria-expanded`. *Finding:* colour swatches were first tiny, non-focusable circles, so they became labelled buttons at least 44 px tall. Quantity buttons in the bag are also 44 px and have spoken labels such as "Decrease quantity".
- **Understandable:** Every form field has a visible label, a hint, and a specific error message ("Please write at least 20 characters (you have 9)"). Navigation is identical on every page and the current page is marked with bold text and an underline, not colour alone. *Finding:* the shop page originally said "48 products" while listing six, so the count is now generated from what is shown.
- **Robust:** Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, `aria-current`, `role="status"` for messages, and `<details>` for the FAQ. The site still works with JavaScript turned off, apart from the filters and bag demo.

## 4. Design Trade-offs
1. **Illustrations instead of photographs.** Flat SVG illustrations load fast, scale cleanly and carry no model-privacy issues, but they show less fabric detail than real photos. Each image is a single file with the same name pattern, so photos can be swapped in later.
2. **System fonts instead of web fonts.** Georgia and Arial avoid extra downloads and layout shift, but give the brand a less distinctive look than a custom typeface.
3. **Persuasion without social proof.** Reviews or "only 3 left" messages would likely increase sales, but they would be invented. The site relies on a useful tool (the checklist) and clear information instead.

## 5. Ethical Consideration
The persuasion supports the visitor's own interest (buying less, choosing better). There is no false scarcity, no countdown timer, no fake reviews and no hidden costs. Notices state that the shop is a demonstration. The forms and checkout send nothing and never ask for card numbers; the only data kept is the checklist progress and bag contents in the visitor's own browser. Sizing language avoids body shaming ("body measurements", not "ideal figure").

## 6. Credits
- Illustrations: created with AI assistance for this project.
- Fonts: Georgia and Arial (system fonts).
- Guidance: W3C WCAG 2.2 quick reference; WebAIM contrast checker; Captology concepts from B.J. Fogg's work on persuasive technology.
- Chart data: the prices of the 16 products on this site. Policies and size measurements are sample content.
- Code and copy are original to this project; [add any code you adapted and its source].
