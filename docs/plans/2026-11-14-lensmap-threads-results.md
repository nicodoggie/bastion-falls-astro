# Vengeful Lensmap migration results

## Delivered

The twelve existing Vengeful thread routes now load native `.lensmap` sources through published
`@lensmap/starlight`, `@lensmap/astro-loader`, and `@lensmap/document` 0.3.0 packages. Astro is
pinned to 7.4.0 for the adapter's experimental private content seam. The native docs collection
retains its previous Markdown extensions, underscore exclusion, schemas, default IDs, and other
collections.

Every authored heading and list item is represented as a thought. Nested, numbered, Unicode, and
blank list items are included. Markdown prose, frontmatter, questions, speculative qualifications,
and deliberately repeated thoughts survive. Connections are untyped structural branches, not newly
inferred causal or chronological relationships.

The map-only sidebar/layout composes the shared live inspector with BF's calendar, Page Info and
native TOC. Mobile Thoughts is independently collapsible. The lower full article remains visible
without JavaScript. Ordinary MDX pages retain their existing composition.

## Conversion coverage

Independent Markdown-AST comparison against the original MDX at base commit `5762b944` checked
item-local text, ordering, parentage, attached prose, and frontmatter. All twelve maps also passed
the installed document engine and loader's `parseMap` analysis.

| Thread | Thoughts | Headings | List items |
| --- | ---: | ---: | ---: |
| Eastonton | 18 | 5 | 12 |
| Elven Boons | 38 | 12 | 26 |
| Hags of Senera | 9 | 4 | 4 |
| Malter Valley | 27 | 9 | 18 |
| Northern Maltreks | 48 | 9 | 39 |
| Port Surrey | 72 | 28 | 44 |
| Rannek Marches | 50 | 12 | 38 |
| Reformism | 41 | 13 | 28 |
| Senera | 43 | 10 | 32 |
| The Maltreks | 49 | 3 | 38 |
| The Narrows | 8 | 1 | 7 |
| Travertines | 81 | 11 | 70 |
| **Total** | **484** | **117** | **356** |

The 473 headings/list items include Reformism's twelve promoted prose labels. The remaining eleven
thoughts preserve introductory prose and separators. All 419 connections are untyped branches;
there are no added cross-connections. These are migration observations, not permanent count limits.

## Verification

- Link-normalization regression: observed RED for the retained `.lensmap` suffix, then GREEN after
  extending the existing helper. Query and fragment spelling remain intact.
- Astro package tests: **41 passed**, zero failed or skipped.
- `pnpm -F @bastion-falls/astro typecheck`: passed.
- `pnpm -C astro exec astro check`: 122 files, zero errors, warnings, or hints.
- Scoped Biome checks: seven changed integration/helper/component files passed. Invoke Biome from
  `astro/` with `--config-path ./biome.jsonc`; root discovery rejects the existing nested-root
  setup.
- Scoped MDX `rumdl` and `mdsf` checks: all three changed character pages passed.
- Full production build: passed, **1,346 pages** generated and Pagefind indexing completed.
- Ten named browser acceptance groups passed across the initial run and focused rechecks: all
  twelve native routes and sidebar entries; graph/inspector navigation; prose/Unicode bullet nodes;
  light/dark themes and responsive widths; mobile disclosure/keyboard independence; Eastonton Stub
  and execution admission; repaired links; ordinary MDX composition; no-JavaScript article reading;
  and absence of browser JavaScript errors.
- Responsive inspection covered 1,440, 1,200, 1,024, and 390 pixel widths, including actual
  screenshots.
- Native development hydration passed. Neighboring map requests retained the browser document and
  current map session; none of the twelve existing generated wrappers changed modification time.
- Independent content/spec review and integration/quality review both passed without findings.

Initial browser harness issues selected hidden duplicate controls or used an incomplete accessible
name for Page Info. Those selectors were corrected rather than changing working product behavior.
A real intermediate-width overflow was traced to Fantasy Calendar's replacement iframe and fixed
with a stable-ancestor, map-scoped `max-width` rule; the rebuilt resize check passed.

## Compatibility notes and limits

- The adapter remains experimental and exact-version-bound; this is not a general Astro
  compatibility guarantee. Future package upgrades need their own consumer qualification.
- Only Eastonton is explicitly admitted to build-time MDX execution, preserving its Stub component.
  Other converted maps use sanitized Markdown. Admission is not a process sandbox.
- Active character references now name `.lensmap` sources while rendering the same extensionless
  public routes. Travertines' old `elven-boons.mdx#markmap` diagram-wrapper destination now links to
  the whole Elven Boons page. No unsupported initial thought-anchor behavior is promised.
- Restart a dev server that was running through the batch extension replacement. Adding the new
  source before deleting its same-slug MDX predecessor can leave the old glob watcher's live ID
  inventory stale. Clean development startup and production generation were verified; no custom
  watcher workaround was introduced.
- The full build emits missing-content-reference and bundle-size warnings. Their reconciliation is
  outside this migration; a successful build is not a warning-free build.
- No raw-map publication endpoints, map-of-maps index, new cross-map navigation infrastructure,
  retrospective lore reconciliation, package publication, push, or deployment was performed.
- The unrelated dirty `5etools-src` submodule is excluded from this change.

## Reproduction

From the repository root:

```sh
pnpm -F @bastion-falls/astro test
pnpm -F @bastion-falls/astro typecheck
pnpm -C astro exec astro check
pnpm -F @bastion-falls/astro build
pnpm -F @bastion-falls/astro dev
```

Open `/world/notes/the-vengeful/threads/elven-boons/`, select a thought, and follow its inspector
connections. Check a prose-heavy map such as Northern Maltreks as well. The seven-day dependency
policy has exact-version adoption exceptions for the three first-party Lensmap 0.3.0 releases; no
global release-age or provenance protection was disabled.
