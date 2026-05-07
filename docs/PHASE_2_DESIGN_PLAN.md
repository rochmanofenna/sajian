# Phase 2 — Design Quality Plan

**Status:** Decisions confirmed (2026-05-07), references anchored. Plan refined. Greenlight from Ryan triggers PR-A.

**Goal:** Storefronts hit Lula Cafe / Blue Bottle / Goodboybob quality bracket — typography hierarchy, photo treatment, sectional rhythm, intentional composition. Bahasa Indonesia copy + Indonesian aesthetic cues come through tenant data (logo, hero image, color choices, food photography), NOT through template defaults that look American.

**Discipline:** Plan PR first, Ryan reviews before any implementation code lands. Same as #22.

## Decisions confirmed

1. **Hero pruning** — DELETE `gradient` + `minimal` from catalog. No weak fallbacks. Empty-ctx case suppresses hero entirely (let about lead).
2. **`image-dominant`** — FOLD into `fullscreen` with `treatment: 'standard' | 'cinematic'` prop. Two redundant variants would confuse AI selection.
3. **`video`** — REMOVE from catalog. Dead code; no orphan variants.
4. **`team_image`** — TENANT-LEVEL field on ctx (`tenants.team_image_url` + surfaced as `ctx.teamImageUrl`). One source of truth, owner uploads once, reused across any people-y section.
5. **`horizontal-carousel`** — REPLACE existing `horizontal` in-place. Rename in catalog. Don't coexist.
6. **Eval reference proximity** — TIGHTEN to 3/3 hit "same quality bracket" OR "borderline." Zero "fall short." A complete archetype failure cannot pass.

## Out of scope (deferred, do not add to this PR or any Phase 2 implementation PR)

- Provenance schema (migration 024-provenance + `src/lib/provenance.ts`)
- Address reconciliation across the four sources (Sandwicherie / Kamarasan / Mindiology)
- Mindiology stale-branch deletion (SLE + KCG)
- Operational claims sibling ticket (`tenants.features` + `tiers` schema defaults)
- Kedai/template Bahasa localization (task #108)
- Architectural review tasks (#95, #96, #97)

## A. Aesthetic direction — anchored to references

**Quality bracket, not cultural register.** The three references define typography / photography / structural quality. They are NOT a styling guide to mimic. Bahasa Indonesia + warm Indonesian aesthetic cues (food culture, regional motifs, warm tones) come through tenant data — not through template defaults that look American.

### Three archetypes

**Archetype 1 — Editorial / Type-driven** · anchor: [Lula Cafe](https://www.lulacafe.com/)

| Axis | Direction |
|---|---|
| Typography | Serif display headline (substantial weight) + geometric sans body |
| Photo treatment | Photo-as-art-object — single large photo per section, never collaged within one section, lots of breathing room |
| Color | Restrained palette — 1-2 brand colors used sparsely, off-white/cream as field |
| Structure | Strong sectional hierarchy — clear major-section breaks vs. minor transitions |
| Family-tenant fit | Mindiology Coffee (modern casual cafe + bakery) |

**Archetype 2 — Photo-dominant minimalist** · anchor: [Blue Bottle](https://bluebottlecoffee.com/us/eng)

| Axis | Direction |
|---|---|
| Typography | Editorial sans display (Inter / Manrope-class) + matching body + small-caps eyebrow above headlines |
| Photo treatment | Single full-bleed image per landing surface, type overlaid in bottom corner (NOT centered) |
| Color | High-contrast — restrained palette with heavy use of white/cream and one accent |
| Structure | Premium spacing — generous whitespace, slow rhythm, restrained motion |
| Family-tenant fit | Future external vendors (specialty / third-wave). May not match any current family tenant directly. |

**Archetype 3 — Playful / color-rich** · anchor: [Goodboybob](https://goodboybob.com/)

| Axis | Direction |
|---|---|
| Typography | Rounded sans display + body, optional handwritten/script accent |
| Photo treatment | Alternating sections — color-block backgrounds for some sections, photographic for others |
| Color | Bright palette, multiple accents, color-block as section background (not just accent) |
| Structure | Casual hand-feel — slight asymmetry, looser type tracking, playful spacing |
| Family-tenant fit | Sandwicherie Lakeside (casual sandwich shop, energetic) |

### Open question on Kamarasan

Kamarasan = "Soulfood Nusantara" (Indonesian comfort food). Doesn't cleanly map to any of the three reference archetypes. Likely a fourth implicit archetype — warm / traditional / food-culture-forward — that the variant catalog needs to support but for which we have no reference URL.

**Plan:** Phase 2 designs against the three referenced archetypes. Kamarasan's regeneration in PR-D will surface whether the variant catalog + theme preset system can express its archetype implicitly (warm color treatment + food-photography focus + regional cues from tenant logo/colors), or whether a fourth archetype needs to be added in a follow-up. Defer the answer to PR-D evidence rather than designing speculatively now.

### Secondary references (gut-check, do not anchor against)

- Stumptown — overlaps Blue Bottle archetype; rugged register
- Foxy Loxy — specialty-with-strong-place-character, moody editorial
- Saxbys — chain aesthetic, not relevant to indie restaurants

## B. Theme preset system (NEW scope under Phase 2)

The variant catalog is structural primitives. Aesthetic identity comes from typography + color treatment + spacing + photo treatment combined. To produce three differentiated archetypes from the same variants, each tenant needs a `theme_preset` that variant components respect at render time.

**Why this is in scope (not optional):**

Without per-tenant theme presets, all three family tenants render the same variants with the same type and color treatment, just with different content. That auto-fails the cross-tenant differentiation eval AND the reference proximity eval (single archetype output can't span Lula + Blue Bottle + Goodboybob). The variant catalog alone is insufficient.

**Shape (locked in PR-A design):**

```ts
// src/lib/storefront/theme-presets.ts (NEW)
export type ThemePreset = 'editorial' | 'minimalist' | 'playful';

export interface ThemeTokens {
  typography: {
    display_font: string;        // Google Fonts family
    body_font: string;
    eyebrow_style: 'small_caps' | 'mono_uppercase' | 'none';
    scale: 'editorial' | 'tight';   // headline scale ramp
  };
  color: {
    palette_density: 'restrained' | 'rich';   // how many colors deployed at once
    primary_deployment: 'sparse' | 'block' | 'accent';
    field: 'cream' | 'white' | 'tinted';
  };
  spacing: {
    rhythm: 'generous' | 'tight';
    section_break: 'soft' | 'hard';
  };
  photo_treatment: {
    style: 'art_object' | 'mosaic' | 'alternating';
  };
}

export const THEME_TOKENS: Record<ThemePreset, ThemeTokens> = {
  editorial:   { /* anchored to Lula Cafe */ },
  minimalist:  { /* anchored to Blue Bottle */ },
  playful:     { /* anchored to Goodboybob */ },
};
```

Variant components read `ctx.themePreset` (default `'editorial'` if unset) and use the corresponding tokens. AI selection (PR-C) auto-picks the preset based on tenant signals (existing color palette, food vs. coffee vs. dessert hints from menu, owner's stated vibe in onboarding chat).

Owner can override via `/admin` after launch.

**Schema additions (small migration in PR-A, separate from the deferred provenance migration):**

```sql
-- migration 024-team-image-and-theme-preset.sql
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS team_image_url TEXT NULL,
  ADD COLUMN IF NOT EXISTS theme_preset TEXT NULL CHECK (
    theme_preset IS NULL OR theme_preset IN ('editorial','minimalist','playful')
  );
```

Surfaced as `ctx.teamImageUrl` and `ctx.themePreset` in `src/lib/storefront/section-types.ts`.

## C. Variant catalog — final shape

### Hero — 6 variants after Phase 2 (was 5 implemented + 1 dead)

| Variant | Status | Notes |
|---|---|---|
| `split` | KEEP, polish | 2-col with hero image right; refresh type treatment per archetype |
| `fullscreen` | KEEP, polish | Adds `treatment: 'standard' \| 'cinematic'` prop (folds image-dominant) |
| `editorial` | KEEP, polish | 12-col grid, large display headline; type treatment respects theme preset |
| `wordmark-overlay` | NEW | Full-bleed `heroImageUrl`; restaurant name as oversized typographic wordmark; minimal CTA in lower corner |
| `photo-collage` | NEW | 3-5 menu item photos in asymmetric mosaic; restaurant name + tagline overlaid in colored card |
| `editorial-quote` | NEW | Pull-quote tagline rendered as oversized italic display; small image; eyebrow text |
| ~~`gradient`~~ | DELETE | Was the "flat green block" case |
| ~~`minimal`~~ | DELETE | Plain, low-personality |
| ~~`video`~~ | DELETE | Dead code in catalog, no implementation |

### About — 5 variants after Phase 2

| Variant | Status | Notes |
|---|---|---|
| `simple` | KEEP | Body + heading, no image |
| `with_image` | KEEP | Body + heading + side image (heroImageUrl) |
| `story` | KEEP | Timeline (timeline fallback already removed in #22) |
| `founder-portrait` | NEW | Vertical image (sourced from `ctx.teamImageUrl`) + caption + body in adjacent column |
| `interior-shot` | NEW | Wide interior shot full-bleed top, text in colored card overlapping bottom edge |

### Featured items — 4 variants after Phase 2 (was 3, +1 net via rename)

| Variant | Status | Notes |
|---|---|---|
| `category-tiles` | NEW | 4-6 large color-blocked tiles, one per category, each with one representative item photo |
| `horizontal-carousel` | NEW (replaces `horizontal`) | Scroll-snap, photo-dominant cards with overlay text |
| `grid` | KEEP | 2-col cards |
| `spotlight` | KEEP | Single featured item, large |
| ~~`horizontal`~~ | RENAME → `horizontal-carousel` | Existing implementation rebuilt; no coexistence |

### Catalog file changes

`src/lib/storefront/section-types.ts` `SECTION_VARIANTS`:

```ts
hero: ['split', 'fullscreen', 'editorial', 'wordmark-overlay', 'photo-collage', 'editorial-quote'],
about: ['simple', 'with_image', 'story', 'founder-portrait', 'interior-shot'],
featured_items: ['category-tiles', 'horizontal-carousel', 'grid', 'spotlight'],
```

(Other section types unchanged in this phase.)

## D. AI variant selection — deterministic rules

**Current behavior:** AI picks variants somewhat arbitrarily. `src/components/storefront/DraftStorefront.tsx` has post-hoc promotion logic (`gradient → fullscreen if heroImageUrl`). Band-aid for AI picking wrong variant upfront.

**Re-engineered approach:** Deterministic rules embedded in the system prompt (`src/lib/ai/system-prompt.ts`). AI pattern-matches ctx → variant. DraftStorefront promotion logic gets removed in PR-C once AI selection is reliable.

**Hero rules (ctx → variant):**

```
heroImageUrl + tagline (>= 8 words)              → wordmark-overlay
heroImageUrl + tagline (short or absent)         → fullscreen treatment=cinematic
heroImageUrl + logo                              → fullscreen treatment=standard (logo as overlay)
no heroImageUrl + many menu photos (>= 6)        → photo-collage
no heroImageUrl + logo + tagline                 → editorial-quote
no heroImageUrl + logo + no tagline              → editorial
no heroImageUrl + no logo + tagline              → split (placeholder image slot)
no heroImageUrl + no logo + no tagline           → SUPPRESS (let about lead)
```

**About rules (ctx → variant):**

```
ctx.teamImageUrl present + body                  → founder-portrait
heroImageUrl + body                              → with_image
ctx.interior_image_url present + body            → interior-shot   (TBD: do we add another tenant field?)
no image + body + 3+ timeline entries            → story
no image + body                                  → simple
body absent                                      → SUPPRESS (already done in #22)
```

(Decision flag: `interior-shot` needs a source image. Either add `tenants.interior_image_url` as a third image field, or use `ctx.heroImageUrl` and let owner choose between `with_image` and `interior-shot` via /admin. Lean toward the latter — fewer fields, owner control via section-level prop. Lock in PR-A.)

**Featured items rules (ctx → variant):**

```
menu_categories.length >= 4 + items have photos (>=50%)  → category-tiles
menu_categories.length 1-3 + items have photos (>=50%)   → horizontal-carousel
menu_categories.length any + low photo coverage (<50%)   → grid
single category, <= 6 items                              → spotlight
```

**Theme preset auto-pick rules (ctx → preset):**

```
tenant signals "specialty coffee" / "third-wave"          → minimalist
tenant signals "casual cafe" / "bakery" / "modern coffee" → editorial
tenant signals "playful" / "dessert" / "casual food"      → playful
default (no signal)                                       → editorial
```

(Signals come from menu category names + tenant tagline + onboarding chat answers. Specifics locked in PR-C.)

## E. Eval coverage — locked criteria

**Phase 2 passes if:** 4 of 5 below pass; reference proximity hits "same quality bracket" OR "borderline" on **3 of 3** references (zero "fall short").

1. **Variant differentiation eval** — 9 synthetic ctx combinations (logo: y/n × heroImageUrl: y/n × menu photo coverage: 0/medium/high). Each combination produces a visually distinct hero variant. Pass: 8/9 distinct.

2. **Cross-tenant differentiation eval** — Mindiology / Sandwicherie / Kamarasan storefronts at 200px-wide thumbnails compared. Tenant identity must be visually distinguishable without name labels (no clone-stamping). Pass: 3/3 pairs distinguishable.

3. **Reference proximity eval** — side-by-side with each of Ryan's 3 reference URLs at 1280px. Ryan rates each Sajian output as "in same quality bracket" / "borderline" / "fall short." **Pass: 3/3 same-bracket-or-borderline. Zero fall-short.** Tightened from 2/3 — a complete archetype failure cannot pass.

4. **No flat-block fallback eval** — render with zero ctx (no logo, no image, no tagline). Either suppresses hero entirely OR (if rule says different) renders with hierarchy + type personality + deliberate composition. Pass: not a solid color block with centered text.

5. **AI variant selection accuracy eval** — 20 prompts per ctx-condition × 9 conditions = 180 evals through `scripts/codegen-eval.mjs`. AI picks rules-dictated variant. Pass: ≥ 95% accuracy.

Evals 1, 2, 4, 5 automatable in CI. Eval 3 manual (Ryan's call).

## F. Cross-tenant visual QA

Process:

1. Snapshot current Mindiology / Sandwicherie / Kamarasan storefronts (3 incognito apex screenshots, baseline). **This already exists in `/tmp/sajian-pre-write-snapshot.json` from #22's discipline; baseline screenshots taken at PR-A start.**
2. Trigger regeneration via the new AI pipeline.
3. Snapshot regenerated storefronts.
4. Before/after side-by-side for Ryan review.
5. Visual regressions on any tenant → iterate prompt/variant code before merging the implementation PR.

## G. Track A — model swap (sequential, unchanged)

Phase 2 ships on Sonnet 4.6. All evals run.

- Phase 2 hits pass criteria → done, no model swap.
- Phase 2 fails reference proximity (≥ 1 fall-short) AND prompt iteration twice without hitting bar → flip codegen route to Opus 4.7 in `src/lib/ai/anthropic.ts`, re-run all 5 evals, compare deltas.

Sequencing isolates "variant system improvement" from "model improvement." Swap trigger criteria locked here so we can't post-hoc decide to swap because output "feels off."

## H. Implementation sequence — checkpointed

This plan PR (#23) → Ryan greenlight → implementation:

**PR-A · Hero variant catalog + theme preset scaffolding + schema migration**
- Migration `024-team-image-and-theme-preset.sql` (`team_image_url`, `theme_preset`)
- `src/lib/storefront/theme-presets.ts` (NEW) — three presets with token tables
- `src/lib/storefront/section-types.ts` — variant catalog updated, `ctx.teamImageUrl` + `ctx.themePreset` surfaced
- `src/components/storefront/sections/Hero.tsx` — gradient/minimal/video deleted, fullscreen `treatment` prop added, three new variants implemented
- `/admin` — owner UI to upload team image + pick theme preset (TBD: AI auto-pick first, manual override surfaces in /admin if owner wants to override)

**🛑 Checkpoint after PR-A merges + Vercel deploys, before PR-B starts:**
- Snapshot all 3 family tenants' apex pages with new heroes (and theme presets auto-picked / manually set as appropriate)
- Compare against the three reference URLs at 1280px
- **Decision rule:**
  - Hero alone closes ≥ 50% of perceived gap to references → PR-B can be scoped lighter than estimated; about + featured-items don't need to do all the work
  - Hero closes 30-50% of gap → PR-B at original scope (all about + featured items variants, full prompt re-engineering in PR-C)
  - Hero closes < 30% → structural problem (theme preset isn't carrying enough of the aesthetic). Iterate theme tokens before PR-B starts. Don't pile on more variants if the foundation isn't holding.

**PR-B · About + FeaturedItems variant additions**
- `About.tsx` — `founder-portrait` + `interior-shot` implementations
- `FeaturedItems.tsx` — `horizontal` rebuilt as `horizontal-carousel`, new `category-tiles` implementation
- Theme preset tokens consumed in both component sets

**PR-C · AI prompt re-engineering + eval expansion**
- `src/lib/ai/system-prompt.ts` — deterministic ctx → variant rules embedded
- `src/lib/ai/system-prompt.ts` — theme preset auto-pick rules embedded
- `scripts/codegen-eval.mjs` + `scripts/ai-routes.json` — eval expansion to 180 evals (9 conditions × 20 prompts)
- `src/components/storefront/DraftStorefront.tsx` — REMOVE post-hoc promotion logic (AI now picks correctly upfront)

**PR-D · Cross-tenant regeneration + reference-proximity eval**
- Trigger regeneration of all 3 family tenants
- Capture before/after screenshots
- Side-by-side with reference URLs
- Ryan runs reference proximity eval (manual)
- Pass → Phase 2 ships verified-live, audit class closes for design quality.
- Fail → iterate per Track A trigger criteria.

Each PR ships verified-live before the next starts. Same discipline as #21 / #22.

## Open items

- **`interior-shot` source image:** new tenant field `interior_image_url` or section-level `props.image_url`? Lean section-level (fewer fields, more owner control). Lock in PR-A.
- **`/admin` UI for theme preset:** scope of owner override surface. PR-A includes scaffolding; full /admin UX may slip to a follow-up if PR-A scope balloons.
- **Kamarasan archetype:** four-archetype expansion deferred to PR-D evidence.

Reference URLs anchored, decisions confirmed, scope settled. Ready for greenlight.
