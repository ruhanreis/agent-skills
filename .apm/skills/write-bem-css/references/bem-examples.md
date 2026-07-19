# BEM examples and decisions

## Contents

- [Basic block, element, and modifier](#basic-block-element-and-modifier)
- [Flat elements and nested blocks](#flat-elements-and-nested-blocks)
- [Variants and state](#variants-and-state)
- [Selector boundaries](#selector-boundaries)
- [Responsive behavior](#responsive-behavior)
- [Preprocessors and nesting](#preprocessors-and-nesting)
- [Legacy migration](#legacy-migration)

## Basic block, element, and modifier

Keep the base class beside each modifier in markup:

```html
<article class="product-card product-card--featured">
  <h2 class="product-card__title">Desk lamp</h2>
  <p class="product-card__price product-card__price--discounted">$40</p>
</article>
```

```css
.product-card {}
.product-card--featured {}
.product-card__title {}
.product-card__price {}
.product-card__price--discounted {}
```

Do not write only `product-card--featured`: a modifier changes a base class and does not replace it.

## Flat elements and nested blocks

Do not reproduce DOM depth in a class name:

```css
/* Avoid */
.product-card__actions__button {}
```

Use a flat element when the part belongs to the original block:

```css
.product-card__action {}
```

Use a nested block when the component is independently meaningful:

```html
<div class="product-card__actions">
  <button class="button button--primary">Buy</button>
</div>
```

Here, `product-card__actions` lays out the card region while `button` owns the reusable button appearance.

## Variants and state

Use a modifier for a component variation and keep semantic state in the appropriate HTML attribute:

```html
<button class="button button--loading" aria-busy="true">
  Saving
</button>
```

When a native pseudo-class expresses the complete state, style it directly:

```css
.button:disabled {}
.text-field:focus-visible {}
```

If application state requires both a modifier and an ARIA or native attribute, update them together. Do not let visual and semantic state disagree.

## Selector boundaries

Prefer selectors that survive markup changes:

```css
/* Prefer */
.navigation__link {}
.navigation__link:hover {}

/* Avoid */
header nav ul li a {}
.navigation .navigation__list .navigation__link {}
#site-header .navigation__link {}
```

Use a descendant selector only when the relationship itself is required and cannot be represented safely by the owning class. Do not style arbitrary nested blocks through a parent block.

## Responsive behavior

Keep responsive rules attached to the same component class:

```css
.product-card {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 48rem) {
  .product-card {
    grid-template-columns: 10rem 1fr;
  }
}
```

Do not create `.product-card--desktop` merely to represent a viewport breakpoint. Use a modifier only when the caller deliberately selects a component variation.

## Preprocessors and nesting

SCSS nesting may generate BEM selectors while keeping the compiled selector flat:

```scss
.product-card {
  &__title {}
  &__price {}
  &--featured {}
}
```

Limit nesting to the BEM suffix and pseudo-classes. Avoid nesting that produces descendant chains or hides the complete selector across many levels. Follow repository lint rules if they require full class names instead of `&` expansion.

## Legacy migration

For a selector such as `.sidebar .item.active > h3`:

1. Identify the component boundary, for example `filter-panel`.
2. Map the styled part and state to `filter-panel__option` and `filter-panel__option--active`.
3. Add the new base and modifier classes to the markup before removing old selectors.
4. Search templates, scripts, and tests for every old class.
5. Verify behavior and visual states, then remove obsolete rules.

Do not perform a partial rename that leaves CSS and markup on different naming systems.
