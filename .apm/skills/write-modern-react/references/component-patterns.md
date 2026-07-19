# Modern React component patterns

## Contents

- [Use ESM module boundaries](#use-esm-module-boundaries)
- [Derive values during render](#derive-values-during-render)
- [Synchronize external systems with Effects](#synchronize-external-systems-with-effects)
- [Model related transitions with a reducer](#model-related-transitions-with-a-reducer)
- [Prefer composition over mode flags](#prefer-composition-over-mode-flags)
- [Keep form ownership explicit](#keep-form-ownership-explicit)
- [Use stable list identity](#use-stable-list-identity)
- [Extract semantic custom Hooks](#extract-semantic-custom-hooks)
- [Test public behavior](#test-public-behavior)

Each code block below represents an independent JavaScript or JSX ESM module without TypeScript annotations or semicolons. Treat filenames and specifiers as placeholders: match the consuming project's observed naming, extension, alias, and resolver conventions. If the project has no observable file naming convention, ask the user before choosing one.

## Use ESM module boundaries

Use named imports and exports for reusable components:

```jsx
import { useId } from "react"

export const LabeledSection = ({ title, children }) => {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  )
}
```

Use a default export only when the framework or local convention gives it specific meaning, such as a route module. Do not create barrel files automatically; add one only when it defines an intentional public API without introducing cycles or hiding ownership.

## Derive values during render

Do not copy a value that can be calculated from props or state into another state variable:

```jsx
import { ProductRow } from "./ProductRow"

export const ProductList = ({ products, query }) => {
  const visibleProducts = products.filter((product) =>
    product.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  )

  return visibleProducts.map((product) => (
    <ProductRow key={product.id} product={product} />
  ))
}
```

Add `useMemo` only if measurement shows that the calculation is expensive or stable identity is required by an optimized consumer.

## Synchronize external systems with Effects

Use an Effect when the component must stay synchronized with something React does not control:

```jsx
import { useEffect } from "react"

import { createConnection } from "../data/chat-connection"

export const useChatConnection = (roomId) => {
  useEffect(() => {
    const connection = createConnection(roomId)
    connection.connect()

    return () => connection.disconnect()
  }, [roomId])
}
```

Do not suppress the exhaustive-dependencies rule. Restructure the Effect, move event-specific work to an event handler, or stabilize the true external boundary.

If data must be fetched in an Effect because no framework data API exists, abort or ignore stale requests and expose loading, empty, and error states.

## Model related transitions with a reducer

Use a reducer when several events update related fields under explicit rules:

```js
export const initialCheckoutState = {
  status: "editing",
  error: null,
}

export const checkoutReducer = (state, event) => {
  switch (event.type) {
    case "submitted":
      return { status: "submitting", error: null }
    case "failed":
      return { status: "failed", error: event.message }
    case "succeeded":
      return { status: "complete", error: null }
    default:
      return state
  }
}
```

Prefer state shapes that make impossible combinations unrepresentable. Keep reducers pure; perform I/O in an event, framework action, or Effect boundary.

## Prefer composition over mode flags

Instead of adding flags such as `isDialog`, `hasFooter`, and `compact`, expose the meaningful structure:

```jsx
import { useId } from "react"

export const Card = ({ title, children, actions }) => {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      {actions && <div>{actions}</div>}
    </section>
  )
}
```

Use `useId` rather than content-derived IDs when multiple instances or arbitrary text can cause collisions.

## Keep form ownership explicit

Choose controlled inputs when React must validate, transform, coordinate, or submit the current value. Choose uncontrolled inputs when the browser or an established form library owns the value. Do not switch an input between controlled and uncontrolled during its lifetime.

Associate every input with a label, connect help and error text when needed, and preserve native submission and keyboard behavior. Disable or otherwise guard duplicate submissions while a mutation is pending.

## Use stable list identity

Use a domain ID that survives reordering:

```jsx
import { TaskRow } from "./TaskRow"

export const TaskList = ({ tasks }) => (
  <ul>
    {tasks.map((task) => (
      <li key={task.id}>
        <TaskRow task={task} />
      </li>
    ))}
  </ul>
)
```

Use a deliberate `key` change to reset a component subtree when its domain identity changes. Do not generate keys during render.

## Extract semantic custom Hooks

Extract a custom Hook when several components share stateful synchronization or when a component benefits from naming a coherent concern. Name it after its purpose, such as `useOnlineStatus` or `useChatConnection`.

Do not create lifecycle wrappers such as `useMount` or `useEffectOnce`; they hide reactive dependencies and make synchronization fragile. A function that calls no Hook should remain a normal function without a `use` prefix.

## Test public behavior

Exercise the component through visible text, roles, labels, navigation, and user events. Cover meaningful loading, empty, success, validation, and unexpected error paths. Avoid asserting Hook calls, internal state, component instances, or implementation-only DOM structure.
