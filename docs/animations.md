# Animation requirements (for QA)

What each animation should do, so it can be checked against a fixed rule. Values come from the
prototype settings in the Figma file **Convertpolo 3.0** unless a row says otherwise.

## Is there one style across the site?

Yes, within each group below. Where the site differs from Figma on purpose, it is listed under
**Intended differences**: do not log those as bugs. Anything else that differs is a bug.

Figma "Ease out" is `cubic-bezier(0, 0, 0.58, 1)`.

## 1. Hero headlines (CRO, LPO, BBS)

On page load, each line starts below its mask, turned **10°** about its top-left corner. It rises
and straightens together. It does not fade. It plays once.

| Page | Screen | Start of each line (seconds after load) | Duration | Easing |
|---|---|---|---|---|
| CRO | Desktop | 0.8, 1.2, 1.4 | 0.8 s | Ease out |
| CRO | Phone | 0, 0.3, 0.6, 0.9, 1.2 | 0.8 s | Ease out |
| LPO (frame 1:9437) | Desktop | 0.8, 1.2, 1.4 | 0.8 s | Ease out |
| LPO | Phone | 0.1, 0.3, 0.6, 0.9, 1.2, 1.6 | 0.3 s | Ease out |
| BBS | Desktop | 0.8, 1.1, 1.4, 1.6 | 0.8 s | Linear |
| BBS | Phone | 0.1, 0.3, 0.6, 0.9, 1.2 | 0.8 s | Ease out |

The hero image does not animate.

**How to check:** reload with the browser's network speed unthrottled and the cache on. Times count
from when the page has finished loading, not from when you press reload.

## 2. Logo strip (LPO frame 1:9437)

Moves left 1100 px in 10 s at constant speed, and repeats without a visible jump.

## 3. Last step of the pinned sequences (CRO, LPO, BBS)

0.6 s, ease out. The testimonials leave to the left while the footer rises from below the screen.
The header stays in place. At 1440 × 1024 the footer rises 930 px (CRO), 890 px (LPO), 970 px (BBS).

## 4. Full-screen menu

Drops in from the top: 1 s on desktop, 0.6 s on phones, ease out.

## Intended differences from Figma

| What | Figma | Site | Why |
|---|---|---|---|
| Moving between sections | A click moves one screen, 0.6 s | Normal scrolling | The click stands in for scrolling in a prototype |
| Content appearing on scroll | None | Blocks lift 32 px and fade in while scrolling from 90% to 55% of the window height, both ways | Client request (mango-media.eu) |
| Hero start height | Lines start about 78% of a line below (phones 73–94%) | 100% of a line below | The text stays fully hidden until it moves |
| CRO hero, both screens | Ease out curve | Power 1 out | Near-identical curve set in Webflow |
| Menu easing | Ease out curve | Power 1 out | As above |
| Case study laptops, on hover | Scroll part of the page | Scroll to the end of the screenshot; still if it is one screen tall | Works with any uploaded screenshot |
| Reduced motion turned on | Not designed | Final state, no movement | Accessibility |

## Not yet checked against Figma

Home intro loader and cards, hero metrics, step animations inside the CRO / LPO / BBS sequences,
before/after slider, case study card flip, testimonials, About Us team carousel, button hovers.
