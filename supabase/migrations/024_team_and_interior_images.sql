-- Sajian 024: tenant-level team + interior image fields.
--
-- Sources for the new About variants (founder-portrait + interior-shot)
-- shipped in Phase 2. Tenant-level rather than section-level so a
-- single owner-uploaded asset feeds any current or future section that
-- wants people-y / interior imagery (founder-portrait today, possibly
-- footer photo or location section later).
--
-- Both fields are NULL by default. Variants that depend on them
-- gracefully suppress when the field is empty (same suppression
-- discipline as #22's audit cleanup).

alter table public.tenants
  add column if not exists team_image_url text,
  add column if not exists interior_image_url text;

comment on column public.tenants.team_image_url is
  'URL to the team / founder photo. Feeds the founder-portrait About variant.';
comment on column public.tenants.interior_image_url is
  'URL to a wide interior shot of the restaurant. Feeds the interior-shot About variant.';
