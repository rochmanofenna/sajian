# Phase 2 — Design Quality Plan

**Goal:** Storefronts look like real Indonesian indie coffee shops (Kopi Tuku / Tanamera / Filosofi Kopi quality bracket), not "AI generated this." Cinematic photography, real type pairing, sectional rhythm, intentional composition. Not flat green blocks with a name centered on them.

**Status:** Sketch / scaffolding. Reference URLs from Ryan pending — the variant catalog details (specific aesthetic direction, type pairing, photo treatment) get firmed up against those URLs once they land. Plan structure + AI prompt approach + eval criteria are locked here.

**Discipline:** Plan PR first, Ryan reviews before any implementation code lands. Same as #22.

## Out of scope (deferred, do not add to this PR)

- Provenance schema (migration 024 + `src/lib/provenance.ts`)
- Address reconciliation across the four sources (Sandwicherie / Kamarasan / Mindiology)
- Mindiology stale-branch deletion (SLE + KCG)
- Operational claims sibling ticket (`tenants.features` + `tiers` schema defaults)
- Kedai/template Bahasa localization (task #108)
- Architectural review tasks (#95, #96, #97)

All of the above queue behind Phase 2 ship + verified-live.

## A. Variant catalog audit + additions

### Current state inventory

`src/lib/storefront/section-types.ts:12` declares the variant catalog:

| Section | Catalog | Implemented (in `src/components/storefront/sections/`) | Notes |
|---|---|---|---|
| `hero` | gradient, minimal, split, fullscreen, editorial, **video** | gradient, minimal, split, fullscreen, editorial | `video` is in catalog but no code path — AI can pick it, falls through to default `gradient` |
| `about` | simple, with_image, story | all 3 | story has fabricated-timeline fallback already removed in #22 |
| `featured_items` | horizontal, grid, spotlight | all 3 | |
| `gallery` | grid, carousel, featured | all 3 | |
| `promo` | banner, card, countdown, floating | all 4 | |
| `contact` | simple, with_map | all 2 | |
| `testimonials` | cards, quotes, grid | all 3 | DEFAULT_REVIEWS removed in #22 |
| `social` | icons, feed | all 2 | |
| `announcement` | bar, modal | all 2 | |
| `canvas` | freeform | 1 | |

### Hero — audit + replace + add

Existing variant assessment (Ryan to confirm post-URLs):

- **`gradient`** (default fallback) — solid color gradient bg with faint hero image overlay (20%). This is the "flat green block with name centered" case Ryan flagged. **Replace or significantly rework.**
- **`minimal`** — white bg + colored text, just lockup/tagline/CTA. Plain, low-personality. **Likely replace.**
- **`split`** — 2-column desktop with hero image right. Decent but generic. **Keep, polish type treatment.**
- **`fullscreen`** — full-bleed hero image with dark gradient overlay. Strongest of the current set. **Keep, refine.**
- **`editorial`** — 12-col grid, large serif name, eyebrow text, side image. Refined. **Keep, refine.**
- **`video`** — declared in catalog but not implemented. **Either implement or remove from catalog.**

New variants (Ryan's spec):

- **`wordmark-overlay`** — full-bleed `heroImageUrl` as canvas, restaurant name rendered as oversized typographic wordmark (no logo image — wordmark is the brand mark), minimal CTA in lower corner. Best when there's a strong photograph + the tagline is short or absent.
- **`photo-collage`** — 3–5 menu item photos arranged in mosaic (asymmetric grid), restaurant name + tagline overlaid in a colored card in one corner. Selected when no `heroImageUrl` but menu items have images (the Sandwicherie case — 178 of 265 items have photos).
- **`editorial-quote`** — refinement of `editorial`. Pull-quote from tagline rendered as oversized italic typography (reference: Filosofi Kopi style), small image, eyebrow text. For tenants with a strong narrative tagline.
- **`image-dominant`** — proposed by Ryan; likely overlaps with `fullscreen`. **Decision needed:** is this meaningfully different from `fullscreen` with property tweaks, or net-new? Lean toward collapsing into `fullscreen` with `intensity: 'cinematic'` prop unless Ryan's reference URLs argue otherwise.

Net change: 5 implemented → likely 5–7 implemented after audit (replace 1–2 weak, add 3 new, possibly fold `image-dominant` into `fullscreen` properties).

### About — audit + add

Existing 3 are usable. Adding:

- **`founder-portrait`** — vertical image (founder/family/team) + caption + body text in adjacent column. Owner uploads a separate "team_image" prop.
- **`interior-shot`** — wide interior shot full-bleed top, text in colored card overlapping the image's bottom edge.

### Featured items / menu preview — audit + add

Existing `horizontal` is weak (looks like a flat scroll-row of cards). Adding:

- **`category-tiles`** — 4–6 large color-blocked tiles, one per category, each with one representative item photo. Selected when `menu_categories.length >= 4` and items have images.
- **`horizontal-carousel`** — refinement of `horizontal`. Scroll-snap, photo-dominant cards with overlay text. Replaces or augments current `horizontal`.

## B. AI variant selection — prompt re-engineering

**Current behavior:** AI picks variants somewhat arbitrarily. `src/components/storefront/DraftStorefront.tsx` has post-hoc promotion logic (`gradient → fullscreen if heroImageUrl`). That's a band-aid for AI picking the wrong variant upfront.

**Re-engineered approach:** Deterministic selection rules embedded in the system prompt (`src/lib/ai/system-prompt.ts`) so the AI picks correctly the first time. DraftStorefront promotion logic gets removed once AI selection is reliable.

**Hero rules (ctx → variant):**

```
heroImageUrl present + tagline present (>= 8 words)        → wordmark-overlay
heroImageUrl present (only)                                → fullscreen
heroImageUrl present + logo present                        → fullscreen (logo as overlay)
no heroImageUrl + many menu photos (>= 6 items with image) → photo-collage
no heroImageUrl + logo present + tagline present           → editorial-quote
no heroImageUrl + logo present + no tagline                → editorial
no heroImageUrl + no logo + tagline present                → split (with placeholder image slot)
no heroImageUrl + no logo + no tagline                     → SUPPRESS hero entirely (let about lead)
```

**About rules (ctx → variant):**

```
team_image present (separate from heroImageUrl) + body  → founder-portrait
heroImageUrl present + body present                     → with_image
no image + body present + 3+ timeline entries           → story
no image + body present                                 → simple
body absent                                             → SUPPRESS (already done in #22)
```

**Featured items rules (ctx → variant):**

```
menu_categories.length >= 4 + items have photos (>=50%) → category-tiles
menu_categories.length 1-3 + items have photos (>=50%)  → horizontal-carousel
menu_categories.length any + low photo coverage (<50%)  → grid
single category, <= 6 items                             → spotlight
```

These rules ship as a structured rule list in the system prompt. The AI doesn't reason about them — it pattern-matches the ctx to the rule and emits the variant string.

## C. Eval coverage — locked criteria

Defined here so we don't post-hoc rationalize what counts as "good enough."

**Phase 2 passes if:** 4 of 5 below pass; reference proximity hits "same quality bracket" on >= 2 of 3 reference URLs.

1. **Variant differentiation eval** — 9 synthetic ctx combinations (logo: y/n × heroImageUrl: y/n × menu photo coverage: 0/medium/high; the unmatchable combos collapse). Each combination must produce a visually distinct hero variant. Pass: 8/9 distinct.

2. **Cross-tenant differentiation eval** — Mindiology / Sandwicherie / Kamarasan storefronts at 200px-wide thumbnails compared. Tenant identity must be visually distinguishable without name labels (no clone-stamping). Pass: 3/3 pairs distinguishable.

3. **Reference proximity eval** — side-by-side with each of Ryan's 3 reference URLs at 1280px. Ryan rates each Sajian output as "in same quality bracket" / "borderline" / "fall short." Pass: 2 of 3 hit "same quality bracket."

4. **No flat-block fallback eval** — render with zero ctx (no logo, no image, no tagline). Must have hierarchy, type personality, deliberate composition. Pass: not a solid color block with centered text.

5. **AI variant selection accuracy eval** — 20 prompts per ctx-condition × 9 conditions = 180 evals run through `scripts/codegen-eval.mjs` (extends existing route registry in `scripts/ai-routes.json`). AI picks rules-dictated variant. Pass: >= 95% accuracy across the 180 evals.

Evals 1, 2, 4, 5 automatable in CI. Eval 3 manual (Ryan's call).

## D. Cross-tenant visual QA

1. Snapshot current Mindiology / Sandwicherie / Kamarasan storefronts (3 incognito apex screenshots, baseline).
2. Trigger regeneration via the new AI pipeline.
3. Snapshot regenerated storefronts.
4. Before/after side-by-side for Ryan review.
5. If regeneration produces visual regressions on any tenant, iterate prompt/variant code before merging the implementation PR.

## E. Track A — model swap (sequential, confirmed)

Phase 2 ships on Sonnet 4.6. Evals above run.

- If Phase 2 hits the pass criteria → done, no model swap.
- If Phase 2 fails reference proximity on >= 2 of 3 refs AND we've iterated prompt twice without hitting bar → flip codegen route to Opus 4.7 (single config change in `src/lib/ai/anthropic.ts`), re-run all 5 evals, compare deltas.

This sequencing isolates "variant system improvement" from "model improvement" so we know what drove quality. Defining the swap trigger criteria here means we can't post-hoc decide to swap because output "feels off."

## F. Implementation sequence

This plan PR → Ryan reviews → reference URLs arrive → plan refined with URL-anchored aesthetic direction → plan greenlit → implementation lands as separate PRs:

- **PR-A**: Hero variant catalog (replacements + new components: `wordmark-overlay`, `photo-collage`, `editorial-quote`; decisions on `gradient` / `minimal` / `image-dominant`)
- **PR-B**: About + FeaturedItems variant additions (`founder-portrait`, `interior-shot`, `category-tiles`, `horizontal-carousel`)
- **PR-C**: AI prompt re-engineering (rules embedded in `src/lib/ai/system-prompt.ts`) + eval expansion in `scripts/codegen-eval.mjs` + remove DraftStorefront promotion band-aid
- **PR-D**: Cross-tenant regeneration + before/after screenshots + Ryan reference-proximity eval

Each PR ships verified-live before the next one starts. Same discipline as #21 / #22.

## Decision points for Ryan to confirm before code

1. **Hero pruning:** Replace `gradient` and `minimal` (the weak variants), or keep them as fallbacks and only add new?
2. **`image-dominant` net-new vs. fold into `fullscreen`:** I lean fold-in unless reference URLs argue otherwise.
3. **`video` variant:** Implement (extra surface area) or remove from catalog (it's currently dead code that AI could pick)?
4. **About `team_image` prop:** Add a new field on `ctx` / tenant record for `founder-portrait` to source from? Or scope it as a section-level `props.image_url`?
5. **Featured items `horizontal` replacement:** Is `horizontal-carousel` an upgrade-in-place (rename), or coexist with old `horizontal`?
6. **Eval pass criteria:** 4 of 5 + 2 of 3 references — too lenient, too strict, or right?

Reference URLs land in a follow-up message. Plan gets updated there with aesthetic direction informed by the references.
