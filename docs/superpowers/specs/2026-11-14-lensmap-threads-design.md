# Lensmap migration for Vengeful planning threads

## Goal and agreed direction

Integrate published Lensmap packages into the existing Astro/Starlight site and replace the twelve
Vengeful thread MDX sources with native `.lensmap` documents at the same public routes.

Every bulleted point becomes a thought node, recursively, including lists outside Markmap fences and
lists inside otherwise prose-heavy sections. Do not retain an entire authored list as one thought.
Preserve the notes as planning material, not newly adjudicated canon.

Nico approved this integration and conversion contract, including the every-bullet clarification.
Implementation and qualification follow the
[implementation plan](../../plans/2026-11-14-lensmap-threads-implementation.md).

## Conversion contract

- Preserve source frontmatter under Lensmap `frontmatter`, including titles and existing tags.
- Convert headings into thoughts, preserving their hierarchy, order, wording, links, and empty
  sections.
- Convert every unordered list item into a thought, with each nested item connected to its
  containing item. Wrapped lines and continuation paragraphs belong to the same item, not additional
  thoughts.
- Apply the same item-to-thought rule to numbered lists, preserving their order and meaningful
  ordinal wording.
- Treat visibly authored bullet lists using Unicode bullet characters as lists too. In Reformism,
  several such points share a physical line; do not collapse them into one thought.
- Keep standalone prose with its containing section. Introductory prose without a heading may use an
  introductory thought; do not manufacture an authoritative document-title root for every map.
- Preserve blockquotes, emphasis, links, questions, alternatives, and unfinished wording. Empty list
  items remain explicit empty placeholder thoughts rather than disappearing.
- Remove the old Markmap presentation fences and their diagram-only configuration. Convert the
  outline-like text fences in Eastonton as authored outlines, not inert code blocks.
- Use untyped connections for authored structural parent-child relationships. Do not infer
  chronology, dependency, prevention, shared identity, or causality from nesting or prose links.
- Do not deduplicate repeated names or join separate thoughts merely because their wording matches.
- Preserve existing link destinations and repair references affected by the extension change. Retain
  useful old heading/diagram fragment destinations where feasible through explicit anchors, or
  update active referring links to the corresponding new target. Do not invent a target for an
  already broken historical link; report unrelated pre-existing failures separately.
- Preserve the Eastonton stub indication. If native component rendering is required to retain it,
  admit only the exact owned local map through the integration's explicit MDX capability; do not
  enable executable rendering globally.

## Site integration

Use the published `@lensmap/starlight` integration and its owning loader/document packages rather
than copying viewer or layout implementation into Bastion Falls. Pin the chosen integration release.
Discovery found npm latest `0.3.0` and locally installed Astro `7.4.0`; the adapter is experimental
and uses an exact-version private Astro content seam. Verify installed package compatibility
natively.

Extend native docs loading to include `.lensmap` alongside Markdown and MDX without changing
existing IDs, schema extensions, draft handling, or ordinary doc routes. Keep the current
left-sidebar override and automatic navigation behavior.

Extend BF's existing PageSidebar composition with the package's shared sidebar shell and live
inspector. Keep Fantasy Calendar, Page Info, and the native TOC with their existing route guards. On
narrow screens, provide a separate Thoughts disclosure beside the existing mobile panels. Use one
shared viewer session, not independent map and inspector state. Make inspector mounting intentional
even where a map's native TOC would otherwise gate the entire rail; do not fabricate headings.

Render the interactive map above an always-visible, server-rendered full article. Keep the viewer
out of Starlight prose layout while retaining normal prose styling for the article. Respect the
host's light/dark theme. Existing source-relative prose links remain document links; public raw-map
endpoints, new cross-map portals, and a map-of-maps index are not prerequisites for this migration.

## Scope and boundaries

Own the Astro dependency manifest and root lockfile, integration/content-loader/sidebar wiring, the
thread conversions, directly affected active links, and focused tests or documentation needed for
those changes. Inspect consumers before selecting exact helper changes. Do not edit Lensmap's
sibling repository, rewrite lore, reconcile old prep against later play, alter raw transcripts, or
touch the dirty `5etools-src` submodule. Nico subsequently authorized a scoped local commit after
qualification; pushing, publishing packages, and deployment remain separately authorized actions.

## Verification and completion

Validate every converted document with the real Lensmap engine and BF's content schema. Review
conversion coverage against all twelve original files: every heading/list item, its content and
nesting, frontmatter, placeholders, and affected links must survive. Use retained Git source for
comparison; do not build a permanent parallel content census or freeze these notes with brittle
snapshot tests.

Use focused RED/GREEN tests for new executable behavior if custom glue is genuinely necessary.
Prefer native package installation, schema checks, lint, and build proof for declarative wiring and
content. Run the relevant existing suites once the integration is stable, plus a full Astro
production build.

Exercise hydrated map selection and inspector navigation in a real browser/DOM test, including
nested bullet thoughts, representative prose-heavy maps, mobile disclosure, light/dark styling, and
an ordinary MDX page. Check full article reading without JavaScript, stable routes/navigation, and
representative rewritten links. Use local browser automation for verification; do not open shared
preview tools unless asked. Inspect desktop and narrow screenshots as well as assertions. Report
pre-existing failures and any unverified boundary explicitly rather than claiming a clean full-site
result.
