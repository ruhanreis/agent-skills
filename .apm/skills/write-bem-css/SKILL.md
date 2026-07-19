---
name: write-bem-css
description: Write, review, and refactor modular CSS using the Block, Element, Modifier (BEM) naming convention. Use when creating or changing CSS, SCSS, Sass, or Less; naming classes in HTML, JSX, TSX, or templates; converting legacy selectors to BEM; reviewing stylesheet architecture; or defining frontend CSS conventions for components, variants, and UI states.
---

# Write BEM CSS

Produce predictable, reusable styles whose class names communicate component boundaries without depending on DOM structure.

## Follow the workflow

1. Inspect the local styling context.
   - Read repository instructions, stylesheet tooling, component markup, nearby styles, and lint or formatting configuration.
   - Preserve established public class names unless the task includes a coordinated migration.
   - Follow stricter local BEM conventions when they are documented.
2. Model the component before naming classes.
   - Choose a **block** that is independently meaningful and reusable.
   - Create an **element** only for a part whose meaning depends on that block.
   - Create a **modifier** only for a variant, state, appearance, or behavior that changes the base block or element.
   - Compose blocks instead of making one block responsible for an unrelated nested component.
3. Apply the naming grammar consistently.
   - Use lowercase kebab-case words.
   - Name blocks as `.block`, elements as `.block__element`, block modifiers as `.block--modifier`, and element modifiers as `.block__element--modifier`.
   - Include the base class whenever a modifier class appears in markup.
   - Keep elements flat: never write `.block__element__part`; use `.block__part` or introduce a nested block.
4. Keep selectors local and low-specificity.
   - Target a single BEM class whenever possible.
   - Avoid IDs, tag qualification, DOM-dependent descendant chains, and selectors that leak across block boundaries.
   - Attach pseudo-classes and pseudo-elements directly to the owning class.
   - Use media or container queries for responsive behavior instead of encoding viewport sizes as modifiers.
5. Coordinate CSS and markup.
   - Update every class reference in templates, components, scripts, tests, and documentation.
   - Use semantic HTML and native attributes for meaning; use BEM classes for styling.
   - Prefer dedicated `data-*` attributes for JavaScript and test hooks so styling names can evolve safely.
   - Keep state modifiers synchronized with semantic attributes such as `disabled`, `aria-expanded`, or `aria-busy`.
6. Verify the result.
   - Search for stale selectors and class references after renaming.
   - Check base, modifier, interactive, responsive, and nested-block states.
   - Run the repository's formatter, style linter, tests, and build commands that cover the changed styles.

## Make naming decisions deliberately

- Name blocks by component responsibility, not page position or visual appearance: prefer `.search-form` over `.header-form` or `.blue-form`.
- Name elements by their role inside the block: prefer `.card__title` over `.card__large-text`.
- Name modifiers by the variation they express: prefer `.button--danger` or `.button--loading` over `.button--red` when color is not the actual domain concept.
- Do not create an element when an existing standalone block can be composed.
- Do not use modifiers as utilities. Keep project utilities separate and explicit when they are permitted.
- Do not mirror every DOM node with a BEM class; add classes only where styling or component structure requires them.

## Review in priority order

1. Selectors that unintentionally affect other components or depend on fragile DOM nesting.
2. Modifier classes used without their base class, chained elements, or ambiguous block boundaries.
3. CSS and markup references that diverge during a rename or migration.
4. Excessive specificity, duplicated variants, and elements that should be composed blocks.
5. Naming inconsistencies that reduce readability without changing behavior.

Read [references/bem-examples.md](references/bem-examples.md) when choosing between an element and a nested block, representing state, using preprocessors, or migrating legacy selectors.

## Communicate the result

When implementing, summarize the block model, important naming choices, compatibility considerations, and verification performed. When reviewing, lead with concrete boundary, specificity, and synchronization problems; cite exact locations and propose the smallest safe correction. State explicitly when no material BEM issue is found.
