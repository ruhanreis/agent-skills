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

Each code block below represents an independent ESM module. Match the consuming project's specifier convention; use `./Component`, `./Component.js`, or an alias according to its TypeScript and bundler configuration.

## Use ESM module boundaries

Use named imports and exports for reusable components and colocate type-only imports explicitly:

```tsx
import { useId, type ReactNode } from "react";

export type LabeledSectionProps = {
  title: string;
  children: ReactNode;
};

export const LabeledSection = ({ title, children }: LabeledSectionProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  );
};
```

Use a default export only when the framework or local convention gives it specific meaning, such as a route module. Do not create barrel files automatically; add one only when it defines an intentional public API without introducing cycles or hiding ownership.

## Derive values during render

Do not copy a value that can be calculated from props or state into another state variable:

```tsx
import type { Product } from "../domain/product";
import { ProductRow } from "./ProductRow";

export type ProductListProps = {
  products: Product[];
  query: string;
};

export const ProductList = ({ products, query }: ProductListProps) => {
  const visibleProducts = products.filter((product) =>
    product.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );

  return visibleProducts.map((product) => (
    <ProductRow key={product.id} product={product} />
  ));
};
```

Add `useMemo` only if measurement shows that the calculation is expensive or stable identity is required by an optimized consumer.

## Synchronize external systems with Effects

Use an Effect when the component must stay synchronized with something React does not control:

```tsx
import { useEffect } from "react";

import { createConnection } from "../data/chat-connection";

export const useChatConnection = (roomId: string) => {
  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect();

    return () => connection.disconnect();
  }, [roomId]);
};
```

Do not suppress the exhaustive-dependencies rule. Restructure the Effect, move event-specific work to an event handler, or stabilize the true external boundary.

If data must be fetched in an Effect because no framework data API exists, abort or ignore stale requests and expose loading, empty, and error states.

## Model related transitions with a reducer

Use a reducer when several events update related fields under explicit rules:

```tsx
export type CheckoutState =
  | { status: "editing"; error: null }
  | { status: "submitting"; error: null }
  | { status: "failed"; error: string }
  | { status: "complete"; error: null };

export type CheckoutEvent =
  | { type: "submitted" }
  | { type: "failed"; message: string }
  | { type: "succeeded" };
```

Prefer state shapes that make impossible combinations unrepresentable. Keep reducers pure; perform I/O in an event, framework action, or Effect boundary.

## Prefer composition over mode flags

Instead of adding flags such as `isDialog`, `hasFooter`, and `compact`, expose the meaningful structure:

```tsx
import { useId, type ReactNode } from "react";

export type CardProps = {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
};

export const Card = ({ title, children, actions }: CardProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      {actions && <div>{actions}</div>}
    </section>
  );
};
```

Use `useId` rather than content-derived IDs when multiple instances or arbitrary text can cause collisions.

## Keep form ownership explicit

Choose controlled inputs when React must validate, transform, coordinate, or submit the current value. Choose uncontrolled inputs when the browser or an established form library owns the value. Do not switch an input between controlled and uncontrolled during its lifetime.

Associate every input with a label, connect help and error text when needed, and preserve native submission and keyboard behavior. Disable or otherwise guard duplicate submissions while a mutation is pending.

## Use stable list identity

Use a domain ID that survives reordering:

```tsx
import type { Task } from "../domain/task";
import { TaskRow } from "./TaskRow";

export type TaskListProps = {
  tasks: Task[];
};

export const TaskList = ({ tasks }: TaskListProps) => (
  <ul>
    {tasks.map((task) => (
      <li key={task.id}>
        <TaskRow task={task} />
      </li>
    ))}
  </ul>
);
```

Use a deliberate `key` change to reset a component subtree when its domain identity changes. Do not generate keys during render.

## Extract semantic custom Hooks

Extract a custom Hook when several components share stateful synchronization or when a component benefits from naming a coherent concern. Name it after its purpose, such as `useOnlineStatus` or `useChatConnection`.

Do not create lifecycle wrappers such as `useMount` or `useEffectOnce`; they hide reactive dependencies and make synchronization fragile. A function that calls no Hook should remain a normal function without a `use` prefix.

## Test public behavior

Exercise the component through visible text, roles, labels, navigation, and user events. Cover meaningful loading, empty, success, validation, and unexpected error paths. Avoid asserting Hook calls, internal state, component instances, or implementation-only DOM structure.
