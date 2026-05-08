// Theme presets — Phase 2 design quality.
//
// Each preset bundles typography pairing + color deployment + spacing
// rhythm + photo treatment into one of three archetypes. Variant
// components read `ctx.themePreset` and adjust rendering accordingly.
// Without per-tenant presets, all tenants render variants in the same
// Sajian house style and the cross-tenant differentiation eval auto-
// fails (one variant catalog can't span Lula + Blue Bottle + Goodboybob
// quality bracket simultaneously).
//
// Anchored references:
//   • editorial  → Lula Cafe (modern casual cafe + bakery; Mindiology fit)
//   • minimalist → Blue Bottle (specialty / third-wave; future external vendor)
//   • playful    → Goodboybob (casual / dessert / creative; Sandwicherie fit)
//
// Quality bracket, not cultural register: these archetypes set the
// typography / photography / structural quality bar. Bahasa Indonesia
// copy + Indonesian aesthetic cues come through tenant data (logo,
// hero image, color choices, food photography), NOT through template
// defaults that look American.
//
// Font-stack rationale: Fraunces handles Indonesian diacritics well,
// has variable axes for editorial AND playful weight contrasts. Plus
// Jakarta Sans was designed by an Indonesian foundry (Tokotype) for
// Indonesian text — bulletproof rendering and already loaded in the
// root layout. Manrope is Inter's slightly-warmer sibling. DM Sans is
// rounded enough to feel friendly without becoming cartoony.
//
// Avoided categories (Google Fonts traps for Indonesian rendering):
//   • Display scripts (Caveat / Pacifico / Permanent Marker) — weak
//     Latin-extended coverage, awkward Indonesian-specific accents
//   • Overused condensed sans (Bebas Neue / Anton) — house-style cliché
//   • Generic display fonts that depend on illustration to carry
//     personality (the Goodboybob lesson — its playfulness is
//     illustration + photography mix, NOT typography alone)

export type ThemePreset = 'editorial' | 'minimalist' | 'playful';

export const DEFAULT_PRESET: ThemePreset = 'editorial';

export interface ThemeTokens {
  typography: {
    // CSS var name to use as the display font. Must be one of the
    // --font-* vars wired in src/app/layout.tsx.
    display_var: string;
    body_var: string;
    eyebrow_style: 'small_caps' | 'mono_uppercase' | 'color_chip';
    // Headline scale ramp. `editorial` favors larger, dramatic display;
    // `tight` is closer to body sizing for a more restrained feel.
    scale: 'editorial' | 'tight';
    // Display weight bias. `playful` uses heavier weights with optional
    // italic axis; `editorial` uses regular semibold; `minimalist` uses
    // light-to-medium for premium register.
    display_weight: 'light' | 'medium' | 'heavy';
  };
  color: {
    // How densely the brand colors are deployed. `restrained` uses 1-2
    // colors sparsely; `rich` deploys multiple accents with color-block
    // section backgrounds.
    palette_density: 'restrained' | 'rich';
    // How the primary brand color is used. `sparse` = tiny accents;
    // `block` = section backgrounds; `accent` = buttons / hover states.
    primary_deployment: 'sparse' | 'block' | 'accent';
    // Background field color. `cream` = warm off-white (editorial);
    // `white` = pure white (minimalist); `tinted` = brand-tinted background
    // for warmth (playful).
    field: 'cream' | 'white' | 'tinted';
  };
  spacing: {
    // Section vertical rhythm. `generous` adds extra py- on sections;
    // `tight` keeps the existing scale.
    rhythm: 'generous' | 'tight';
    // Section transitions. `soft` blends; `hard` uses color-block edges.
    section_break: 'soft' | 'hard';
  };
  photo_treatment: {
    // `art_object` = single large photo per section (Lula style);
    // `mosaic` = multiple photos in one section (photo-collage hero);
    // `alternating` = color-block sections alternating with photo
    // sections (Goodboybob style).
    style: 'art_object' | 'mosaic' | 'alternating';
  };
}

// Concrete tokens per preset. Fonts reference next/font CSS variables
// declared in src/app/layout.tsx. Owner-set heading_font_family /
// body_font_family overrides take precedence over preset fonts via
// the layout's CSS-var emission.
export const THEME_TOKENS: Record<ThemePreset, ThemeTokens> = {
  editorial: {
    typography: {
      display_var: '--font-display',
      body_var: '--font-sans',
      eyebrow_style: 'small_caps',
      scale: 'editorial',
      display_weight: 'medium',
    },
    color: {
      palette_density: 'restrained',
      primary_deployment: 'sparse',
      field: 'cream',
    },
    spacing: {
      rhythm: 'generous',
      section_break: 'soft',
    },
    photo_treatment: {
      style: 'art_object',
    },
  },
  minimalist: {
    typography: {
      display_var: '--font-manrope',
      body_var: '--font-sans',
      eyebrow_style: 'small_caps',
      scale: 'tight',
      // Was 'light' (font-weight 400). Bumped to 'medium' (font-weight 600)
      // 2026-05-08 after PR-A checkpoint surfaced that thin display weight
      // gets visually swallowed by photo-overlay scenarios. Blue Bottle's
      // typography is restrained but confident — not delicate.
      display_weight: 'medium',
    },
    color: {
      palette_density: 'restrained',
      primary_deployment: 'accent',
      field: 'white',
    },
    spacing: {
      rhythm: 'generous',
      section_break: 'soft',
    },
    photo_treatment: {
      style: 'art_object',
    },
  },
  playful: {
    typography: {
      display_var: '--font-display',
      body_var: '--font-dm-sans',
      eyebrow_style: 'color_chip',
      scale: 'editorial',
      display_weight: 'heavy',
    },
    color: {
      palette_density: 'rich',
      primary_deployment: 'block',
      field: 'tinted',
    },
    spacing: {
      rhythm: 'tight',
      section_break: 'hard',
    },
    photo_treatment: {
      style: 'alternating',
    },
  },
};

export function tokensFor(preset: ThemePreset | null | undefined): ThemeTokens {
  return THEME_TOKENS[preset ?? DEFAULT_PRESET];
}

// Tailwind-friendly field-color resolver. Takes the tenant's brand
// colors and returns the concrete background color string for the
// preset's `field` token. Cream = warm off-white tinted slightly
// toward the tenant's primary; white = pure background; tinted =
// 4% primary tint for warmth.
export function fieldBackground(
  tokens: ThemeTokens,
  colors: { primary: string; background: string },
): string {
  switch (tokens.color.field) {
    case 'cream':
      return colors.background;
    case 'white':
      return '#FFFFFF';
    case 'tinted':
      return `${colors.primary}0a`;
  }
}
