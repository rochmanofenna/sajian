-- Sajian 025: tenant theme preset (Phase 2 design quality).
--
-- Theme preset bundles typography pairing + color deployment + spacing
-- rhythm + photo treatment into one of three archetypes that variant
-- components respect at render time. Without per-tenant presets, all
-- tenants render variants in the same Sajian house style and the cross-
-- tenant differentiation eval auto-fails.
--
-- Three presets:
--   • editorial   — anchored to Lula Cafe (modern casual cafe + bakery)
--   • minimalist  — anchored to Blue Bottle (specialty / third-wave)
--   • playful     — anchored to Goodboybob (casual / dessert / creative)
--
-- theme_preset_source distinguishes AI auto-picks (`ai_default`) from
-- explicit owner overrides (`owner_chosen`) so future preset-rule
-- improvements only re-evaluate AI defaults; explicit owner choices
-- are respected as deliberate decisions. Same architectural family as
-- the deferred provenance system; adding now avoids retrofitting later.

alter table public.tenants
  add column if not exists theme_preset text
    check (theme_preset is null or theme_preset in ('editorial', 'minimalist', 'playful')),
  add column if not exists theme_preset_source text not null default 'ai_default'
    check (theme_preset_source in ('ai_default', 'owner_chosen'));

comment on column public.tenants.theme_preset is
  'One of editorial | minimalist | playful. Null falls back to editorial in code. See src/lib/storefront/theme-presets.ts for token tables.';
comment on column public.tenants.theme_preset_source is
  'ai_default = picked by AI auto-rules; owner_chosen = explicit /admin override. Re-evaluate ai_default rows when preset rules improve; respect owner_chosen rows.';
