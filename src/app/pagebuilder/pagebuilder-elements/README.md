# Pagebuilder Elements

Composable, atomic elements — the "Elements" panel described in the
pagebuilder-blocks README. 13 categories (Groove Apps, Buttons, Checkout
Forms, Countdown Timers, Devices, Form, Layout, Lists, Media, Navigation
Bar, Tabs, Text, Other), 2 example elements each.

## Relationship to Blocks

An Element is structurally identical to a Block (`html` +
`editableFields`), just smaller in scope and meant to be placed either
standalone or inside a Block's `data-slot` region. `render.ts` in
../pagebuilder-blocks resolves both from a single `resolveTemplate()`
lookup — a `PageSectionInstance.templateId` can point at either registry
without the renderer needing to know which.

## Elements that themselves have slots

Most elements are leaves (a Button, a Heading). A few — currently the
two-column Layout row and the Tab Panel — declare their OWN `slots`,
meaning they're containers you can drop further elements into. This is
what makes nesting recursive: a Two-Column Row inside a Content block's
slot, with a Heading and an Image dropped into each column, is three
levels deep and the renderer handles it without special-casing depth.

## "Groove Apps" category — placeholder pattern, not real integrations

We don't have a live third-party integrations catalog, so this ships
with a generic Embed Code element and a chat-widget mount placeholder.
When a real integration is identified (e.g. a specific review widget or
booking tool), add it here following the same shape — id, category:
GrooveApps, html with a clearly-marked mount point, editableFields for
whatever config it needs.

## Extending

Same pattern as blocks: add to the relevant `elements/<category>.ts`
file, list it in that file's exported array — `index.ts` picks it up
automatically. To make an element a container, add a `slots` array with
`data-slot="key"` regions in its html.
