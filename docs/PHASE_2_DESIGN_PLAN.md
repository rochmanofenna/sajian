# Phase 2 — Design Quality Plan

**Status:** Decisions confirmed (2026-05-07), references anchored. Plan refined. Greenlight from Ryan triggers PR-A.

**Goal:** Storefronts hit Lula Cafe / Blue Bottle / Goodboybob quality bracket — typography hierarchy, photo treatment, sectional rhythm, intentional composition. Bahasa Indonesia copy + Indonesian aesthetic cues come through tenant data (logo, hero image, color choices, food photography), NOT through template defaults that look American.

**Discipline:** Plan PR first, Ryan reviews before any implementation code lands. Same as #22.

## Decisions confirmed

**Round 1 (2026-05-07):**

1. **Hero pruning** — DELETE `gradient` + `minimal` from catalog. No weak fallbacks. Empty-ctx case suppresses hero entirely (let about lead).
2. **`image-dominant`** — FOLD into `fullscreen` with `treatment: 'standard' | 'cinematic'` prop. Two redundant variants would confuse AI selection.
3. **`video`** — REMOVE from catalog. Dead code; no orphan variants.
4. **`team_image`** — TENANT-LEVEL field on ctx (`tenants.team_image_url` + surfaced as `ctx.teamImageUrl`). One source of truth, owner uploads once, reused across any people-y section.
5. **`horizontal-carousel`** — REPLACE existing `horizontal` in-place. Rename in catalog. Don't coexist.
6. **Eval reference proximity** — TIGHTEN to 3/3 hit "same quality bracket" OR "borderline." Zero "fall short." A complete archetype failure cannot pass.

**Round 2 (2026-05-07, after Ryan's plan-diff review):**

7. **`interior_image_url`** — TENANT-LEVEL field on ctx, parallel to `team_image_url`. Same one-source-of-truth reasoning.
8. **`theme_preset_source` provenance column** — distinguishes `ai_default` from `owner_chosen` so future preset-rule improvements only re-evaluate AI-default tenants. Same architectural family as the deferred provenance system; adding now avoids retrofitting later. Two-state enum (no `ai_drafted_pending` — theme preset has no draft-then-approve state).
9. **`wordmark-overlay` trigger fix** — keys on restaurant name length (≤ 3 words AND ≤ 18 chars), not tagline length. The variant treats the NAME as oversized typographic display; long names break the aesthetic.
10. **`editorial` graceful degradation** — when `no heroImageUrl + logo` triggers editorial, the variant must adapt (logo as right-column focal point, no empty image placeholder). Implemented in PR-A's `Editorial` component, not punted to a separate variant.
11. **Theme preset auto-pick is conservative + multi-signal** — fires `minimalist` or `playful` only when ≥ 2 positive signals align (owner_language + brand_color HSL combo + menu_signal + tagline_tone). Default fallback is `editorial`. Never default to `playful` on uncertainty — wrong-fit playful reads worse than house-default.
12. **Chat onboarding asks bundled into PR-C** — system prompt is already being touched for variant selection rules; chat asks for `team_image_url` + `interior_image_url` ride alongside in the same review pass, gated so existing tenants aren't re-prompted post-onboarding.

**Round 3 (2026-05-07, second pass after Ryan's read-the-actual-doc review):**

13. **Font stacks locked per preset** — Fraunces (editorial + playful display), Inter (universal body), Manrope (minimalist display), DM Sans (playful body). Avoided categories: display scripts (Caveat / Pacifico / Permanent Marker — weak Indonesian rendering), overused condensed sans (Bebas Neue — house-style cliché), generic display fonts that depend on illustration-not-typography. Concrete font stacks revisited only if PR-D reference-proximity eval fails AND we've ruled out other quality issues.
14. **Hero rule priority: wordmark-overlay wins for short-name + image** — rule 1 fires first; logo (if present) rides along as small corner mark. Reverses round-2's tentative "fullscreen-with-logo wins" decision. Rationale: editorial archetype (Lula reference) leads with typography, not logo overlays. Long names still fall through to fullscreen variants — wordmark fires only when name is short enough for typographic display to work.
15. **Migration split into 024 + 025** — `024-team-and-interior-images.sql` (image columns) + `025-theme-preset.sql` (preset enum + source). Independently shippable; if theme preset enum has an issue, image columns still land.
16. **🛑 Checkpoint criteria are now concrete** — apply the reference-proximity eval (criterion 3, same 3/3 threshold as Phase 2 verified-live) to the HERO SECTION IN ISOLATION after PR-A. Three decision rules: 3/3 → PR-B scope shrinks, 2/3 → PR-B full scope, 1/3 or 0/3 → STOP and diagnose. Real decision gate, not a vibe check.
17. **Cultural-fit check documented in implementation sequence** — moved from Open Items to PR-D step 6. Show regenerated outputs to family, ask gut-reaction question, dial back Western reference proximity if response is "too cold / too American." Manual gut-check before verified-live, not a formal eval criterion.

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

### Font stacks per preset (locked here to avoid Google Fonts traps for Indonesian rendering)

| Preset | Display | Body | Eyebrow / Accent |
|---|---|---|---|
| `editorial` | **Fraunces** (variable serif, free, Google Fonts) | **Inter** | Inter `font-feature-settings: 'smcp'`, uppercase, tracking 0.18em |
| `minimalist` | **Manrope** (or **Inter Display** if narrower fallback needed) | **Inter** | Inter small-caps, generous tracking, light weight |
| `playful` | **Fraunces** at heavier display weights with optional italic axis (warmth without cursive) | **DM Sans** (rounded, friendly, strong Indonesian rendering) | Color-block chip backgrounds for eyebrow text — playfulness from color/asymmetry, NOT from script/cursive fonts |

**Avoided font categories** (Google Fonts traps that misfire in Indonesian rendering):

- Display scripts (Caveat, Pacifico, Permanent Marker, Sacramento) — weak Latin-extended coverage, awkward Indonesian-specific accents (`é`, long-tail diacritics on words like "café"), look generic-trendy at scale.
- Overused condensed sans (Bebas Neue, Anton) — Sajian's house-style failure mode; the wrong condensed sans + Inter is the AI-generated-startup-site cliché.
- Generic display fonts that depend on illustration / photography to carry the personality. The Goodboybob lesson: its playfulness is *illustration + photography mix*, NOT typography alone. Replicating it via cursive fonts produces something that thinks it's playful but renders as generic-trendy.

**Why these specific choices:**

- **Fraunces** handles Indonesian diacritics well, has variable axes for editorial (subdued) AND playful (heavier weight, slight optical italic) treatments, free on Google Fonts. Used in two presets to reduce font-load weight.
- **Inter** is the universal-fallback geometric sans — bulletproof Indonesian coverage, multiple weights, free.
- **Manrope** is Inter's slightly-warmer sibling — softer terminals, better fit for minimalist preset's premium register without becoming generic.
- **DM Sans** is rounded enough to feel friendly without becoming cartoony — pairs with Fraunces display in the playful preset for warmth without screaming.

**Total font families to load:** 4 (Fraunces, Inter, Manrope, DM Sans). All variable / subset-able. Acceptable bundle weight. Concrete font choices revisited only if PR-D's reference-proximity eval fails AND we've ruled out other quality issues first.

### Schema additions — split migrations

Two independent migrations in PR-A (independently shippable; if one fails, the other still lands):

```sql
-- migration 024-team-and-interior-images.sql
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS team_image_url TEXT NULL,
  ADD COLUMN IF NOT EXISTS interior_image_url TEXT NULL;
```

```sql
-- migration 025-theme-preset.sql
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS theme_preset TEXT NULL CHECK (
    theme_preset IS NULL OR theme_preset IN ('editorial','minimalist','playful')
  ),
  ADD COLUMN IF NOT EXISTS theme_preset_source TEXT NOT NULL DEFAULT 'ai_default' CHECK (
    theme_preset_source IN ('ai_default','owner_chosen')
  );
```

Surfaced as `ctx.teamImageUrl`, `ctx.interiorImageUrl`, `ctx.themePreset` in `src/lib/storefront/section-types.ts`. `theme_preset_source` is internal — never reaches `ctx`.

**Why split:** image columns and theme preset are independent concerns. Splitting means an enum-constraint issue on `theme_preset` doesn't block the image columns from landing, and future audits trace image bugs vs theme bugs separately. `theme_preset_source` rides with `theme_preset` because the source is inseparable from its preset (provenance tracking belongs with the data it tracks).

**Why `theme_preset_source`:** Distinguishes AI auto-picks from owner explicit choices. When preset rules improve in a future iteration, only `ai_default` rows get re-evaluated; `owner_chosen` rows are respected as deliberate overrides. Same architectural family as the deferred provenance system — adding it here avoids retrofitting later. Two-state enum (not four) because there's no AI-drafted-pending-approval state for theme preset; AI just picks and ships, owner can override.

## C. Variant catalog — final shape

### Hero — 6 variants after Phase 2 (was 5 implemented + 1 dead)

| Variant | Status | Notes |
|---|---|---|
| `split` | KEEP, polish | 2-col with hero image right; refresh type treatment per archetype |
| `fullscreen` | KEEP, polish | Adds `treatment: 'standard' \| 'cinematic'` prop (folds image-dominant) |
| `editorial` | KEEP, polish | 12-col grid, large display headline; type treatment respects theme preset |
| `wordmark-overlay` | NEW | Full-bleed `heroImageUrl`; restaurant name as oversized typographic wordmark (the wordmark IS the primary brand mark in this variant); if a logo also exists, it renders as a small corner mark for brand consistency without competing with the wordmark; minimal CTA in lower corner |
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
| `interior-shot` | NEW | Wide interior shot full-bleed top (sourced from `ctx.interiorImageUrl`), text in colored card overlapping bottom edge |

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

**Hero rules (ctx → variant) — explicit numbered priority, top-down match-first-wins:**

```
1. heroImageUrl + name_short (≤3 words AND ≤18 chars)        → wordmark-overlay
                                                                (logo, if present, renders as small corner mark)
2. heroImageUrl + name_long + logo                            → fullscreen treatment=standard (logo as overlay)
3. heroImageUrl + name_long + no logo                         → fullscreen treatment=cinematic
4. no heroImageUrl + many menu photos (≥6 items with image)   → photo-collage
5. no heroImageUrl + logo + tagline                           → editorial-quote
6. no heroImageUrl + logo + no tagline                        → editorial (logo-focal — see graceful degradation below)
7. no heroImageUrl + no logo + tagline                        → split (placeholder image slot)
8. no heroImageUrl + no logo + no tagline                     → SUPPRESS (let about lead)
```

**Resolution for the most common onboarding case** (heroImageUrl + tagline + logo + short name): rule 1 fires. Wordmark-overlay wins; the logo rides along as a small corner mark. Rationale — for the editorial archetype (Lula reference), typographic treatment of the name leads the brand mark, with the logo present but secondary. This matches the references better than logo-overlay for short-name tenants.

For long-name tenants with image + logo, rule 2 fires (wordmark fails on long names regardless of logo presence). For long-name with image and no logo, rule 3 fires.

`name_short` keys on the restaurant name itself, not the tagline. Rationale: `wordmark-overlay` treats the NAME as oversized typographic display — long names like "Kamarasan Soulfood Nusantara" wrap awkwardly and break the wordmark aesthetic. The variant fires only for short-brand-name + image combos where the typographic treatment shines.

**Editorial graceful degradation (logo-only, no heroImageUrl):**

The standard `editorial` variant has a side image slot. When `no heroImageUrl + logo + no tagline` fires this variant, the implementation MUST detect the no-image state and adapt the layout: large logo becomes the visual focal point in the right column (replacing the image slot), with editorial type treatment on the name + eyebrow text in the left column. No empty placeholder rectangles. This case happens disproportionately during early onboarding when the owner has uploaded a logo but no menu photos yet — the variant must read intentional, not unfinished. PR-A implements this graceful degradation in `Editorial` component.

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

**Theme preset auto-pick rules — conservative, multi-signal, default-resistant:**

Default preset is `editorial` for every tenant unless multiple high-confidence signals align toward `minimalist` or `playful`. Better to under-fire the distinctive presets and look safe-default than over-fire and look wrong-fit.

**Signal sources** (combined into a per-preset confidence score):

- **owner_language** — phrases the owner used during onboarding chat (extracted via the chat transcript stored in `onboarding_drafts`)
- **brand_color** — primary tenant color analyzed for hue family (warm/cool/neutral) + saturation + lightness (HSL)
- **menu_signal** — derived from menu category names (e.g. "coffee" / "specialty" / "dessert" / "bakery" / "warung")
- **tagline_tone** — short/concise/editorial vs. playful punctuation/exclamations vs. neutral

**Fire `minimalist` only when ≥ 2 positive signals:**

- owner_language matches `{specialty, single-origin, third-wave, premium, refined, minimalist}`
- brand_color is restrained (≤ 2 dominant colors, low saturation OR very high contrast b/w with one accent)
- menu_signal indicates specialty coffee (categories like "Single Origin," "Filter," "V60," "Specialty Coffee")
- tagline_tone is concise (≤ 6 words) with editorial register

**Fire `playful` only when ≥ 2 positive signals:**

- owner_language matches `{playful, fun, colorful, cute, casual, vibrant, friendly, kekinian}`
- brand_color is in warm hue family (yellow / orange / pink / red / coral) WITH saturation > 60% AND lightness > 50% (the combination matters — a dark high-sat warm color reads "premium," not "playful")
- menu_signal indicates dessert / bakery / ice cream / casual food (categories like "Donut," "Pastry," "Es Krim," "Cake")
- tagline_tone uses playful language ("yummy," "fun," "delicious," exclamation marks, emoji)

**`editorial` is the default fallback:**

- All cases not meeting the ≥ 2 signals threshold for minimalist or playful → `editorial`
- This includes ambiguous cases where signals split between presets
- `editorial` is the closest preset to current Sajian house style (lowest-risk fallback)

**Never default to `playful` when uncertain.** Applying playful to a wrong-fit tenant (e.g. a serious specialty coffee shop, or a traditional warung) reads worse than house-style default. Editorial is the safe default; minimalist and playful must earn it.

Specifics — exact phrase lists, HSL boundary numbers, signal extraction from chat transcript — locked in PR-C alongside the rest of the prompt re-engineering.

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

**PR-A · Hero variant catalog + theme preset scaffolding + schema migrations**
- Migration `024-team-and-interior-images.sql` (`team_image_url`, `interior_image_url`)
- Migration `025-theme-preset.sql` (`theme_preset` enum + `theme_preset_source` provenance)
- `src/lib/storefront/theme-presets.ts` (NEW) — three presets with token tables AND concrete font stacks per Section B (Fraunces / Inter / Manrope / DM Sans)
- `src/lib/storefront/section-types.ts` — variant catalog updated; `ctx.teamImageUrl`, `ctx.interiorImageUrl`, `ctx.themePreset` surfaced
- `src/components/storefront/sections/Hero.tsx` — gradient/minimal/video deleted, fullscreen `treatment` prop added, three new variants implemented (`wordmark-overlay`, `photo-collage`, `editorial-quote`); `editorial` updated for logo-only graceful degradation
- `/admin` — scaffolding-only: barebones dropdown writing to `tenant.theme_preset` (flips `theme_preset_source` to `owner_chosen`); upload affordances for `team_image_url` + `interior_image_url`. One-line description per option, no preview, no comparison view. Polish slips.

**🛑 Checkpoint after PR-A merges + Vercel deploys, before PR-B starts:**

Apply the **reference-proximity eval (criterion 3) to the HERO SECTION IN ISOLATION**, not the full page. Crop screenshots to just the above-the-fold hero region for the 3 family tenants. Side-by-side against the 3 reference URLs' hero sections at 1280px. Ryan rates each Sajian hero "same quality bracket" / "borderline" / "fall short."

**Concrete decision rule:**

- **3/3 hits same-bracket-or-borderline** → hero alone is doing most of the design work. PR-B scope shrinks: about + featured items might just need polish on existing variants, not the full new-variant set. Re-spec PR-B before opening it.
- **2/3 hits same-bracket-or-borderline** → PR-B ships full scope as planned (founder-portrait, interior-shot, category-tiles, horizontal-carousel).
- **1/3 or 0/3 hits** → STOP. Hero variants alone aren't fixing the design problem. Possible causes: theme preset tokens are wrong, font choices are wrong, references don't translate to Indonesian context, or variant primitives are insufficient. Diagnose before continuing. Do not pile on more variants if the foundation isn't holding.

This is a real decision gate, not a vibe check. The 3/3 criterion mirrors the same eval used at Phase 2 verified-live, applied earlier and narrower so we know the foundation is sound before building on top.

**PR-B · About + FeaturedItems variant additions**
- `About.tsx` — `founder-portrait` + `interior-shot` implementations
- `FeaturedItems.tsx` — `horizontal` rebuilt as `horizontal-carousel`, new `category-tiles` implementation
- Theme preset tokens consumed in both component sets

**PR-C · AI prompt re-engineering + eval expansion + chat onboarding asks**
- `src/lib/ai/system-prompt.ts` — deterministic ctx → variant rules embedded
- `src/lib/ai/system-prompt.ts` — theme preset auto-pick rules embedded (conservative multi-signal version per section D)
- `src/lib/ai/system-prompt.ts` — exact phrase lists for `owner_language` signal extraction; HSL boundary numbers for brand_color signal; menu category keyword maps for menu_signal
- `scripts/codegen-eval.mjs` + `scripts/ai-routes.json` — eval expansion to 180 evals (9 conditions × 20 prompts)
- `src/components/storefront/DraftStorefront.tsx` — REMOVE post-hoc promotion logic (AI now picks correctly upfront)
- **`src/app/api/ai/chat/route.ts`** — add chat onboarding asks for the new tenant fields populated by migration 024:
  - Ask for team/founder photo after the about-section content gets captured ("Punya foto kamu / tim / founder yang bisa kita pajang? Pengunjung suka liat siapa di balik tempatnya.")
  - Ask for interior shot after basic identity is captured ("Punya foto interior toko? Mau aku tampilin di halaman tentang.")
  - Both gated: only ask if the tenant field is currently NULL AND the tenant is in initial onboarding OR has just launched. Existing post-onboarding tenants are not re-prompted on subsequent /admin chat sessions. Gate logic lives alongside other onboarding-step gates in the chat handler.

Why bundled here, not deferred: migration 024 adds `team_image_url` + `interior_image_url`, which `founder-portrait` and `interior-shot` variants depend on. Without chat asks to populate these fields, the new variants are dormant features waiting on a future /admin UX. PR-C is already touching the system prompt for variant selection rules — the chat asks are the same surface area, same review pass.

**PR-D · Cross-tenant regeneration + reference-proximity eval + cultural-fit check**

1. Trigger regeneration of all 3 family tenants on the new variant catalog + theme preset system.
2. Capture full-page incognito apex screenshots (1280px) for each: Mindiology, Sandwicherie, Kamarasan.
3. Side-by-side with reference URLs (Lula / Blue Bottle / Goodboybob).
4. **Reference-proximity eval (formal):** Ryan rates each Sajian output as "same quality bracket" / "borderline" / "fall short." Pass criterion: 3/3 same-or-borderline, zero fall-short.
5. **Variant differentiation eval, cross-tenant differentiation eval, no-flat-block eval, AI variant selection accuracy eval** — automated, run via `scripts/codegen-eval.mjs` extension shipped in PR-C.
6. **Cultural-fit check (manual gut-check, not formal eval):** Show regenerated outputs to Ryan's family (the Mindiology / Sandwicherie / Kamarasan owners). Ask the gut-reaction question:
   - "Does this feel like a real Indonesian coffee shop?" (Mindiology)
   - "Does this feel like a real sandwich place in Jakarta?" (Sandwicherie)
   - "Does this feel like a real Indonesian soulfood restaurant?" (Kamarasan)

   The 3 Western references set the QUALITY BAR; cultural-fit check is a separate axis. If family says "feels too American," "too cold," "too austere" — that's signal to dial back Western reference proximity in iteration and pull warmer Indonesian aesthetic cues through tenant data (color palette adjustments, copy register, food-culture motifs from menu items / regional names). Not a formal eval pass criterion — family is the eval, gut reaction is the result. Hold as a check before marking Phase 2 verified-live.

7. **Decision:**
   - All formal evals pass + cultural-fit check passes → Phase 2 ships verified-live, design-quality audit class closes.
   - Formal evals pass but cultural-fit fails → iterate aesthetic direction (theme preset tokens, possibly add fourth Kamarasan-class archetype) before declaring verified-live.
   - Formal evals fail → iterate per Track A model-swap trigger criteria.

Each PR ships verified-live before the next starts. Same discipline as #21 / #22.

## Open items

- **`/admin` UI scope for theme preset and tenant image fields:** scaffolding-only in PR-A — barebones dropdown writing to `tenant.theme_preset` (flips `theme_preset_source` to `owner_chosen`); upload affordances for `team_image_url` + `interior_image_url`. One-line description per option, no preview, no comparison view. Polish slips to whenever it earns its place. Don't let scope expand here.
- **Kamarasan archetype:** four-archetype expansion deferred to PR-D evidence. If `editorial` or `minimalist` applied to Kamarasan looks credible after regeneration, no fourth preset needed. If both look wrong, that's evidence-based scope expansion in a follow-up PR after Phase 2 ships verified-live.
- **Cultural-fit check before verified-live:** not a formal eval criterion; Ryan's family is the eval. Hold as a check before Phase 2 marks verified-live: show the regenerated tenant outputs to family, ask "does this feel like a real Indonesian [coffee shop / sandwich place / soulfood restaurant]?" If they say "feels too American" or "too cold," that's signal to dial back Western reference proximity and pull warmer Indonesian aesthetic cues through tenant data (color palette adjustments, copy register, food-culture motifs). The 3 Western references set the QUALITY BAR; cultural credibility is a separate judgment.

**Resolved (do not re-litigate):**

- ~~`interior-shot` source image~~ — tenant-level field `interior_image_url`, parallel to `team_image_url` (decision #7).
- ~~Theme preset provenance~~ — `theme_preset_source` enum on migration (decision #8).
- ~~`wordmark-overlay` trigger condition~~ — keys on name length, not tagline length (decision #9).
- ~~`editorial` logo-only edge case~~ — graceful degradation in the variant component (decision #10).
- ~~`playful` preset over-fire risk~~ — conservative multi-signal rule, default to `editorial` on uncertainty (decision #11).
- ~~Migration field population~~ — chat onboarding asks bundled into PR-C (decision #12).

Reference URLs anchored, decisions confirmed, edge cases addressed, scope settled. Ready for greenlight.
