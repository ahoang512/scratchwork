# Launch checklist

Go through this before the real site launches. Status as of 2026-12-18. This is a working list, not legal advice.

## What the site collects today

- No accounts, no forms, no analytics, no cookies.
- Practice progress is saved only in the visitor's own browser (localStorage).
- Fonts load from Google Fonts, which sends each visitor's IP address to Google. Self-hosting the fonts would remove that.

## Legal pages

- [ ] **Privacy policy.** Say what's above: nothing is collected, progress stays in the browser, plus fonts and any analytics added later.
- [ ] **Terms of use.** Short: for learning, no guarantees, no warranty.
- [ ] Items 3–6 of the original list (hidden in the screenshot, probably cookie consent and related items). Fill these in.

## Data and third parties

- [ ] Collect only the data the site needs.
- [ ] Analytics: none today. If added, use a cookie-free tool and list it in the privacy policy.
- [ ] Third-party embeds: only Google Fonts. Consider self-hosting the fonts.

## Accessibility

- [ ] Alt text: SVG diagrams need titles or descriptions for screen readers.
- [ ] Color contrast: check in light and dark mode.
- [ ] Keyboard-friendly forms: answer boxes work, but the diagram drawing tool and drag-to-place interactions need keyboard alternatives.
- [ ] Clear button labels: mostly done with aria-labels; audit the icon-only buttons.

## Content

- [ ] No fake reviews or testimonials.
- [ ] No unsupported claims, such as "guaranteed grade improvement".
- [ ] Business details: the contact email is public. Add a name or business name if tutoring is sold.
- [x] Image copyright: all diagrams are hand-made SVG and fonts are open-licensed (OFL). There are no photos.

## Laws

- [ ] COPPA (students under 13): fine while nothing is collected. Revisit before adding sign-ups or analytics.
- [ ] GDPR and CCPA: covered by an accurate privacy policy.
- [ ] ADA and accessibility expectations once it's a business site.
- [ ] Other legal risks: have a lawyer review the site before it becomes a paid business.
