# Pagebuilder Block System

A block library + rendering layer for Miastro's pagebuilder — premade,
category-organized blocks (headers, CTAs, pricing, testimonials, etc.)
that sit alongside a first-class "paste your own HTML" option, both
rendered through the same sanitize path.

## Why this shape

**Blocks are data, not components.** Each `BlockTemplate` is a plain
object with an `html` string (Tailwind, self-contained) and a list of
`editableFields`. That's deliberate:

- The exact same block can render server-side (building the real page)
  and inside the builder's live canvas — no dual implementation to keep
  in sync.
- It puts "premade block" and "pasted custom HTML" on equal footing:
  both are just HTML strings that flow through `renderSection()`. A
  premade block is really just custom HTML that we happen to have
  written and pre-approved, with editable slots marked in.
- Non-engineers (or future contributors) can add a new block by copying
  an existing one in `blocks/<category>.ts` — no React/JSX required.

## How editing works

Editable regions are marked directly in the HTML with
`data-editable="key"`:

```html
<h2 data-editable="headline">Ready to get started?</h2>
```

`renderTemplateInstance()` merges a template's base `html` with a
`fieldValues` map (`{ headline: "New copy here" }`) by regex-replacing
the marked region's inner content — text fields are HTML-escaped,
richtext is passed through a narrow DOMPurify allowlist, and
image/url/link fields are checked against `javascript:`/`data:` before
being dropped into `src`/`href`.

This intentionally avoids a full templating engine: the block markup
itself is static and author-controlled (we write it, it ships in the
codebase), so the only untrusted input is the override *values* — and
those get sanitized regardless of which field they're going into.

## How custom HTML works

`kind: 'custom-html'` sections skip the template/fieldValues path
entirely and store raw HTML directly, run through `sanitizeCustomHtml()`
(DOMPurify, blocking `<script>`, inline event handlers, iframes/objects)
**on the server**, before it's ever persisted. The client-side preview
in `CustomHtmlEditor.tsx` uses a sandboxed `<iframe srcDoc>` rather than
`dangerouslySetInnerHTML`, so a user can preview their own markup
(including a `<style>` block) without it fighting the builder UI's CSS
or executing anything against the parent page — but that's a UX
convenience, not the security boundary. The real boundary is the
server-side sanitize call, since a user could always call the save API
directly and skip the iframe.

**Do not weaken this to allow `<script>`.** If a specific block
genuinely needs client-side behavior (the countdown timer and progress
bar blocks do — see below), ship that as reviewed platform JS keyed off
a `data-*` attribute, not as arbitrary embedded script.

## Blocks needing a small client controller

Two categories emit markup with `data-*` hooks but no inline JS, since
none is allowed through the sanitizer:

- **Countdown timers** (`data-countdown-block`, `data-countdown-target`
  or `data-countdown-duration-seconds`) — needs a tiny interval-based
  controller that finds these on mount and ticks the digits.
- **Progress bars** (`data-progress-block`, `data-progress-goal`) —
  needs to be wired to your actual cart total.
- **Tabs** (`data-tabs-block`, `data-tab-trigger`, `data-tab-panel`) —
  needs a click handler toggling the `hidden` class.

Ship these as one small shared script (e.g.
`components/PagebuilderRuntime.tsx`, mounted once per page, using
`querySelectorAll` + `MutationObserver` so it still picks up blocks
added live in the builder canvas) rather than duplicating JS per block.
Not included here since it's UI-framework-agnostic glue, not block
content — happy to build it next if useful.

## Integration checklist

1. Drop this folder in as `src/lib/pagebuilder/` (or wherever your
   existing pagebuilder code lives).
2. Add the `PageSection` model from `prisma-schema-addition.prisma` to
   your schema (adjust the `Page` relation name to match what exists),
   run a migration.
3. Swap your current HTML-only editor's "insert block" action to open
   `BlockPicker`, and its raw-HTML path to `CustomHtmlEditor` — both
   already produce `PageSectionInstance`-shaped data.
4. Use `PageRenderer` (or `BlockRenderer` for one section) anywhere you
   currently render a page's HTML-only body.
5. Add the `isomorphic-dompurify` package: `npm install isomorphic-dompurify`.

## Extending the library

Add a new block: open `blocks/<category>.ts`, copy the nearest existing
entry, give it a new `id` (never reuse/rename a shipped id — pages may
already reference it), write the HTML, list its `editableFields`. Add it
to the exported array in that file. Nothing else changes — `index.ts`
picks it up automatically.

Add a new category: add it to the `BlockCategory` enum and
`CATEGORY_LABELS` in `types.ts`, create `blocks/<new-category>.ts`
following the existing pattern, import + spread it into `BLOCK_LIBRARY`
in `index.ts`, and add it to `CATEGORY_ORDER`.

## v2 additions: Elements, slots, and Pages-as-blocks

Three things were added on top of the original block system:

**1. Elements** (`../pagebuilder-elements/`) — a second, smaller-scoped
registry (Buttons, Text, Media, Layout, Lists, Form, Checkout Forms,
Countdown Timers, Navigation Bar, Tabs, Devices, Groove Apps, Other).
Same shape as a Block, meant to be placed inside a Block's slot or
standalone. See that package's README for details.

**2. Slots** — a Block or Element's html can declare `data-slot="key"`
regions. `PageSectionInstance.children` (keyed by slot key) holds the
child instances placed there; `render.ts`'s `resolveSlots()` recurses
through them. This is what makes "select the button inside this block
and edit or replace it" actually work: the button is its own
`PageSectionInstance` with its own `PropertiesPanel`, not baked into the
parent block's flat fields. `components/PropertiesPanel.tsx` is the UI
this opens into; `components/ElementPicker.tsx` is what opens when a
user clicks an empty slot.

**IMPORTANT — scope of what's retrofitted:** only ONE of the 38
original blocks (`content-03-flexible-container`) has been converted to
use slots, as a proof of concept + test case (see the runtime tests
this was validated against). The other 37 still use flat
`data-editable` fields only — you cannot yet click into, say, the CTA
block's button and edit it as a separate element. Retrofitting the rest
is mechanical (replace a fixed field with a `data-slot`, decide default
children) but is real per-block work, not a config flip — treat it as
its own follow-up pass, block by block or as-needed, not a batch job to
rush.

**3. Pages-as-blocks** (`pages.ts`, `components/PagePicker.tsx`) — the
block picker can show a "Pages" category listing existing Core/Template/
Landing pages (from `MerchantPage`), each offering "Embed" (renders that
page's live sections inline, via `kind: 'page-embed'`) or "Edit as HTML"
(forks its current output into an editable `kind: 'custom-html'`
section). The data-fetching side (`FetchPageSummaries`) is a type only —
implementing it against `MerchantPage` is repo-specific and left for
integration.

**Cycle detection is NOT implemented.** `renderSection()`'s page-embed
path will infinite-loop if Page A embeds Page B which embeds Page A
(directly or transitively). The integration layer MUST track visited
page ids and refuse/break cycles before calling `resolveEmbeddedPage`
recursively — see the NOTE comment in `render.ts`.

## What's in this delivery

19 categories, 2 fully-built example blocks each (38 total), covering:
Empty Blocks, Alert Bars, Call to Action, Checkout Forms, Contact Us,
Content, Countdown Timers, Download Boxes, Features, Footers, Gallery,
Headers, Navigation Bars, Opt-In Forms, Pricing, Progress Bars, Tabs,
Team, Testimonials.

Each is real, usable markup (not lorem-ipsum placeholders) written
against a Combat Creatine-style storefront as the running example,
since that's the brand most of these blocks would actually ship for —
swap copy/images per-store via the `editableFields`.
