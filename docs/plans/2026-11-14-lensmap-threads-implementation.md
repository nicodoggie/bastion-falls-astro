# Vengeful Lensmap Threads Implementation Plan

> **For Hermes:** Use the subagent-driven-development skill when executing this plan with delegated
> implementation. Apply the personalized tdd-review-workflow boundaries below, not blanket test or
> per-task reviewer requirements. Keep conversion writes serialized under one owner.

**Goal:** Publish all twelve existing Vengeful planning threads as native Lensmap pages, with every
heading and list item represented as a thought and all current public routes preserved.

**Architecture:** Consume published Lensmap packages through the existing Astro content collection
and Starlight renderer. BF owns collection admission, sidebar composition, link normalization and
authored content. Reuse Lensmap's viewer, inspector and article renderer without copying their
implementation.

**Tech Stack:** pnpm 12.15.0, Node 24.22.1, Astro 7.4.0, Starlight 0.42.6, React 19.3.1,
`@lensmap/starlight`, `@lensmap/astro-loader`, and `@lensmap/document` 0.3.0.

## Authority and execution boundary

The approved contract is
[the migration design](../superpowers/specs/2026-11-14-lensmap-threads-design.md).
Nico explicitly requires every bullet, including nested bullets and those outside Markmap fences, to
become a node. Numbered lists receive the same treatment. Do not reopen these choices.

Worktree: `/home/ensu/Projects/bastion-falls-astro`, currently `main`. Refresh status before edits.
The existing unrelated modification is inside `5etools-src`; leave it untouched and do not inspect
it. Nico subsequently authorized a scoped local commit after qualification. Push, publication,
deployment, credential changes, new worktrees, and sibling Lensmap-repository edits remain outside
scope. Installation from the public package registry and local verification are within scope.

Allowed changes are the paths explicitly named below, this plan/design, and directly affected active
links found during scoped discovery. Preserve other dirty work. Raw transcripts are immutable.
Historical evidence paths can remain historical references; do not sweep every old correction
artifact merely because a source extension changed. Canon and speculative wording must remain
unchanged.

Evidence order: user-approved design and bullet clarification; current BF source; exact installed
package source/types; native build/browser behavior. Historical Lensmap probes are background, not
production acceptance. Read project instructions and relevant skills before executing.

## Verification policy

Apply `tdd-review-workflow`: focused RED/GREEN for the actual new executable link behavior; native
installation, schema, lint and build evidence for declarative integration and authored conversion.
Do not add string-assertion tests for configuration or permanent exact-count snapshots of editable
notes. Native content analysis plus a one-time conversion comparison protects this migration more
cheaply than a new general-purpose importer or source census framework.

Browser acceptance uses locally owned automation, not shared T3 preview tools unless requested.
Retain exact command cwd and exits. Browser code must not silently import sibling Lensmap source as
a substitute for testing installed packages. Existing browser tooling may be reused for automation,
but record its resolved location and load the real BF page from BF's owned server.

## Task 1: Install the published integration

**Modify:** `astro/package.json`, `pnpm-lock.yaml`, `astro/astro.config.ts`, `pnpm-workspace.yaml`.

### Step 1: Resolve the registry contract and current peers

Repeat the read-only package metadata checks at execution time. The inspected release requires exact
Astro 7.4.0 and has matching peers for the currently installed Starlight/React integration. Confirm
resolved versions after installation; caret ranges in BF's manifest are not proof of compatibility.

### Step 2: Add direct dependencies

From the repository root, run:

```sh
pnpm -F @bastion-falls/astro add --save-exact @lensmap/starlight@0.3.0 @lensmap/astro-loader@0.3.0 @lensmap/document@0.3.0
```

Inspect lockfile scope and installed package README/types. Do not upgrade unrelated dependencies.
The first native install rejected these first-party releases under the seven-day release-age policy.
Add exact `minimumReleaseAgeExclude` entries for the three `@lensmap/*@0.3.0` releases, following
the workspace's existing exact-version first-party adoption precedent. Preserve all other install
policy. Pin Astro 7.4.0 in the owning manifest if needed to express the adapter's actual
compatibility rather than permitting a future normal install to select an unsupported private seam.

### Step 3: Register the integration

Import `lensmap` from `@lensmap/starlight` and add it alongside the existing integrations. Keep
Satteri, its auto-imports/link rewriting, MDX, React, lexicon generation, and Starlight overrides.
Admit only the exact Eastonton `.lensmap` path through `mdx.admittedSources` if preserving its Stub
component requires executable rendering. The other maps remain on the sanitized Markdown path.

Do not add public raw-map endpoints, cross-map loading infrastructure, Turbo tasks, or a replacement
renderer. Package compatibility/setup failures must be reported, not patched in the sibling project.

## Task 2: Extend native docs admission without changing routes

**Modify:** `astro/src/content.config.ts`.

### Step 1: Preserve the installed stock loader behavior

The inspected Starlight `dist/loaders.js` uses native `glob()` with the default ID generator and
`**/[^_]*.{markdown,mdown,mkdn,mkd,mdwn,md,mdx}`. BF supplies no custom `generateId`; the existing
auto-sidebar collection loads only `_meta.yaml` files and does not need changing.

### Step 2: Use the equivalent mixed glob

Replace only the docs collection's `docsLoader()` call with the already imported native `glob()`:

```ts
loader: glob({
  base: "./src/content/docs",
  pattern: "**/[^_]*.{markdown,mdown,mkdn,mkd,mdwn,md,mdx,lensmap}",
}),
```

Remove the now-unused `docsLoader` import. Preserve `docsSchema({ extend: docsExtension })`, all
specialized collections, i18n, default IDs, underscore exclusion, and auto-sidebar wiring. BF does
not install Markdoc; do not add speculative Markdoc admission.

### Step 3: Validate the real collection

After converting the first map, run `pnpm -C astro exec astro sync` and inspect its native entry ID,
filePath and metadata alongside an unchanged MDX entry. Verify the extension does not become part of
the public slug. This is native integration proof, not a custom YAML configuration test.

## Task 3: Teach source links about Lensmap

**Modify:** `astro/src/helpers/docs-links.ts`,
`astro/src/plugins/satteri-rewrite-links.test.ts`,
`astro/src/plugins/satteri-rewrite-links.ts` only for its extension documentation.

### Step 1: Add one representative failing regression

Extend the existing plugin tests with a link to `elven-boons.lensmap?view=notes#markmap` from a
source under `/site/src/content/docs/world/notes/the-vengeful/threads/`. Assert the result is
`/world/notes/the-vengeful/threads/elven-boons/?view=notes#markmap`. Exercise the source context as
a `.lensmap` file. This protects extension stripping, source-relative resolution and suffix
retention through the actual plugin seam; do not create a second rewrite pipeline.

Run from the Astro directory:

```sh
node --import tsx --test src/plugins/satteri-rewrite-links.test.ts
```

Expected RED: the URL still contains `.lensmap`.

### Step 2: Make the smallest helper change

Extend `toDocsUrl()`'s terminal extension stripping from Markdown extensions to Markdown or Lensmap:
`/\.(?:mdx?|lensmap)$/`. Retain existing suffix handling, mappings, external URLs, and fragment
rules. Update the plugin's documentation comment. Rerun the focused test once; expect GREEN.

Do not broaden this into arbitrary extension stripping. Relative links rendered within inert maps
already receive the original map `fileURL` from the Lensmap integration; inspect actual rendered
URLs before adding any host workaround.

## Task 4: Compose map sidebars and make the rail independent of TOC

**Modify:** `astro/src/components/PageSidebar.astro`, `astro/astro.config.ts`.
**Create:** `astro/src/components/starlight/TwoColumnContent.astro`.

### Step 1: Add a map-only branch to BF's existing PageSidebar

Detect `entry.filePath?.endsWith('.lensmap')`. On map pages compose these published components:
`SidebarShell.astro`, `LiveInspector.astro`, and `MobileThoughts.astro` from
`@lensmap/starlight/components/`. Use the default matching inspector ID for the native single-map
route. Mount Fantasy Calendar and PageSidebarInfo in the desktop context slot, the existing
MobilePageSidebarInfo in the mobile slot, and native TOC components only when `toc` exists.

Keep the entire existing ordinary-doc branch unchanged. Avoid applying its broad right-sidebar
anchor styles to the new live inspector. Do not duplicate the global mobile dropdown controller:
Lensmap's Thoughts uses its independent native details disclosure.

### Step 2: Handle Starlight's outer gate explicitly

Installed `TwoColumnContent.astro` wraps the entire right-sidebar slot in `starlightRoute.toc`, and
Lensmap's render module currently exports empty headings. A PageSidebar-only edit cannot fix that.
Create a BF override that delegates ordinary pages to the stock
`@astrojs/starlight/components/TwoColumnContent.astro`, forwarding the default and right-sidebar
slots. For map pages render the same two-column semantic structure but mount the sidebar
irrespective of TOC. Keep map-specific desktop width/order rules local to this branch rather than
pretending a TOC exists or editing route locals. Preserve mobile ordering and page-level scrolling.

Register `TwoColumnContent` alongside, not instead of, the existing PageSidebar and Sidebar
overrides. Do not copy the full Starlight Page component or modify node_modules.

### Step 3: Inspect native rendered results

Verify one visible inspector at each breakpoint, closed mobile Thoughts initially, independence from
Page Info, and ordinary MDX behavior. Inspect desktop, intermediate, and narrow geometry, including
whether map and article widths are sensible without `data-has-toc`.

## Task 5: Convert the twelve authored threads

**Replace:** Each listed `.mdx` with the adjacent `.lensmap` in
`astro/src/content/docs/world/notes/the-vengeful/threads/`:

- `eastonton`
- `elven-boons`
- `hags-of-senera`
- `malter-valley`
- `northern-maltreks`
- `port-surrey`
- `rannek-marches`
- `reformism`
- `senera`
- `the-maltreks`
- `the-narrows`
- `travertines`

### Step 1: Convert one complete representative map first

Start with Elven Boons. Use `version: v1`, preserved `frontmatter`, and recursive `nodes` /
`connections`. Every heading and list item becomes a separate thought; use `full_text` for the
item's own Markdown, excluding the child list already represented as connections. Ordinary nodes
need no IDs. Add IDs only for actually referenced targets. Keep all edges untyped.

Preserve heading Markdown and attached prose. For bullet thoughts omit the structural bullet marker
from the node's own text; preserve Markdown emphasis/links and continuation text. Do not add
redundant summaries that would duplicate or rewrite authored labels. Preserve substantive numbering
when an ordered list's ordinal wording matters; order in the array alone must not erase such
wording.

Validate through the installed `DocumentSession` or `parseMap` export, then native Astro sync/build
before mass conversion. Confirm that bullets are actual graph nodes in the hydrated viewer, not
merely text inside their section node.

### Step 2: Convert the remaining files with the same rule

Convert in medium batches, preserving a recoverable comparison to Git originals. One-off TypeScript
conversion helpers may live in agent scratch; do not ship a general importer for these twelve files.
If a parser is used, reuse an installed maintained Markdown AST parser and its source ranges rather
than treating a regular expression as a Markdown grammar. Do not add a production parser dependency
solely for this one-time operation. Perform final authored cleanup through scoped edits.

Special cases requiring direct review:

- Eastonton: Stub, introduction, and both outline-like text fences must survive.
- Reformism: prose lead-ins are not all Markdown headings; preserve their grouping without inventing
  new lore. Split every Unicode bullet, including several on one physical line, into nodes.
- The Maltreks: preserve question/definition-style answers, separators, and the explicitly blank
  kitchen staff bullet as an unresolved thought. Do not infer the blank person's identity.
- Rannek Marches and Northern Maltreks: every bullet in the prose sections becomes a node, too. Keep
  established constraints distinct from possible motives, experiments, and open hooks.
- Senera: preserve both separate outline blocks and their repeated First Elven Conflict thought; do
  not silently deduplicate it.
- Port Surrey: keep incomplete phrases, empty headings, numbered arguments and nested
  qualifications.
- All files: preserve wrapped links, blockquotes, source ordering, and tentative wording. No canon
  corrections, historical updates, inferred cross-links, or relationship type enrichment.

### Step 3: Review semantic coverage

Compare each converted tree with the original heading/list structure and item-local text. Check
frontmatter equivalence and parent-child relationships, not merely the presence of all words. Verify
that every meaningful bullet became a graph node, including blank placeholders and Unicode items.
Document actual coverage in the final result; a fixed node count must not become permanent policy.

Delete original MDX files only after the corresponding map validates; do not leave duplicate native
doc routes. Git retains the originals, so do not add source copies to public content.

## Task 6: Repair directly affected authored references

**Modify:** `astro/src/content/docs/world/characters/angel-rannek.mdx`,
`astro/src/content/docs/world/characters/uther-rannek.mdx`,
`astro/src/content/docs/world/characters/gwyniviere-rannek.mdx`, and the converted Travertines map.

### Step 1: Update source-extension references

Refresh the scoped search before editing; inspected active references point from Angel to Elven
Boons, and from Uther/Gwyniviere to Rannek Marches. Change just those destinations to `.lensmap`.
The link helper must continue emitting the same extensionless public routes.

### Step 2: Handle diagram-only fragments honestly

Travertines links to `elven-boons.mdx#markmap`. The old `markmap` value is a diagram wrapper ID, not
a thought ID. Replace this active diagram link with the new Elven Boons page destination unless
actual installed viewer URL handling proves an equivalent explicit thought anchor works. Do not
promise that an authored ID alone creates a static HTML anchor or supports initial URL selection:
the inspected Starlight ViewerHost does not itself wire a location/history controller. Do not expand
this migration into cross-map navigation implementation. Report a removed legacy diagram fragment if
applicable.

Keep already broken, unrelated targets separate from migration regressions. Do not manufacture new
canonical pages to satisfy an old bad link.

## Task 7: Run native gates and real consumer acceptance

### Step 1: Run relevant static and existing behavioral checks

From the repository root:

```sh
pnpm -F @bastion-falls/astro test
pnpm -F @bastion-falls/astro typecheck
pnpm -C astro exec astro check
pnpm -C astro exec biome check --config-path ./biome.jsonc astro.config.ts src/content.config.ts src/helpers/docs-links.ts src/plugins/satteri-rewrite-links.ts src/plugins/satteri-rewrite-links.test.ts src/components/PageSidebar.astro src/components/starlight/TwoColumnContent.astro
pnpm exec rumdl check -c .rumdl.toml astro/src/content/docs/world/characters/angel-rannek.mdx astro/src/content/docs/world/characters/uther-rannek.mdx astro/src/content/docs/world/characters/gwyniviere-rannek.mdx docs/plans/2026-11-14-lensmap-threads-implementation.md
pnpm exec mdsf verify astro/src/content/docs/world/characters/angel-rannek.mdx astro/src/content/docs/world/characters/uther-rannek.mdx astro/src/content/docs/world/characters/gwyniviere-rannek.mdx
pnpm -F @bastion-falls/astro build
```

Expected: converted maps pass native validation and full-site generation; all twelve existing routes
exist with their titles and readable static thought content. Distinguish baseline warnings/type
errors from introduced failures. Do not rewrite unrelated files to make a baseline gate green. Use
the existing calendar preparation path; do not alter Turbo configuration for this task.

### Step 2: Exercise production and native development

Start an owned preview of the actual BF build and an owned native BF dev server when needed. Use an
available loopback port, record process ownership, and never force-stop another session's server.
Point local browser automation at those exact URLs. Do not create a reduced surrogate site and call
that full BF acceptance.

Verify:

- All twelve thread URLs render without duplicate routes; navigation contains the native map
  entries.
- Elven Boons exposes a former nested bullet as a selectable node; its inspector shows the correct
  text and connection controls move the same viewer session to parent and child thoughts.
- Northern Maltreks/Reformism expose ordinary and Unicode bullets as separate nodes.
- Desktop/intermediate/narrow layouts have no page overflow and retain readable circles/connectors.
- Mobile Thoughts starts closed, opens by keyboard/pointer, follows selection, and does not toggle
  Page Info. Desktop selection is not lost merely by reading its inspector.
- Host light/dark switching keeps chrome and text legible.
- With JavaScript disabled, the full thought article is visible without opening a disclosure.
- Eastonton's Stub renders as intended; other maps do not acquire executable admission.
- Representative links resolve to the same public article routes, including the repaired character
  references and Travertines-to-Elven-Boons link.
- An unchanged ordinary MDX page retains its sidebar, Page Info, calendar mount and TOC behavior.
- Native dev hydration works without browser module errors. Requesting neighboring maps does not
  reload the selected map or lose selection through unnecessary generated-module writes.

Inspect desktop and narrow screenshots, capture browser errors, and distinguish remote Fantasy
Calendar network availability from preservation of its local mount. Stop only owned verification
servers when finished.

### Step 3: Final scope and completion review

Run `git diff --check` and inspect the actual changed-path set from the repository root. Confirm the
original dirty submodule remains untouched, all twelve MDX-to-Lensmap replacements are accounted
for, and no scratch output or generated caches were added. Summarize actual gates, any baseline
limits, route/link behavior, and any removed legacy diagram fragment. Leave work uncommitted unless
Nico separately changes that authorization.

## Plan status

Design and execution approved. Integration and all twelve conversions are implemented and qualified;
independent content and integration reviews passed. Native production build, 41 Astro tests,
TypeScript, Astro diagnostics, scoped lint, production browser checks and native development
hydration passed. See the [qualification results](2026-11-14-lensmap-threads-results.md) for actual
coverage and limitations. Nico authorized a scoped local commit; no push or deployment is
authorized.

During qualification, constrain Fantasy Calendar's replacement iframe within the map-only rail:
its initial fixed width otherwise overflows after a 1440-to-1200 viewport resize. Restart the dev
server once after the batch extension migration; adding replacements before deleting same-slug MDX
sources can leave the old live glob watcher's ID inventory stale. A clean startup and production
build recover the correct routes without a custom watcher workaround.
