---
name: write-modern-react
description: Write, review, refactor, and debug modern React applications and components with ESM modules, maintainable component boundaries, Hooks, state, effects, forms, accessibility, performance, and framework-aware rendering. Use when creating or changing React JSX or TSX files, custom Hooks, component APIs, client or server component boundaries, React 19 Actions, state management, data loading, rendering performance, ES module organization, or React coding standards.
---

# Write Modern React

Build correct, accessible, and maintainable React interfaces while respecting the project's installed React version, framework, and rendering model.

## Follow the workflow

1. Inspect the React environment.
   - Read repository instructions, `package.json`, lockfile, TypeScript, module resolution, lint, test, build, routing, and styling configuration.
   - Inspect sibling components, Hooks, routes, tests, and directories to infer the project's file and directory naming convention.
   - If no naming convention can be inferred, ask the user which convention to use before creating or renaming files.
   - Determine the installed React version, framework, rendering model, React Compiler status, and nearby conventions before selecting APIs.
   - Do not upgrade React, add a state library, enable the compiler, or change framework configuration unless the task requires it.
2. Define the behavioral boundary.
   - Identify user-visible states, inputs, outputs, events, async transitions, errors, loading, empty states, and accessibility requirements.
   - Preserve public props, URLs, server/client boundaries, and observable behavior during refactors unless a contract change is requested.
3. Design components around responsibilities.
   - Prefer function components and composition with explicit, focused props.
   - Write new React modules with ESM `import` and `export`.
   - Keep bundled examples in JavaScript and JSX without TypeScript annotations or semicolons. In an actual project, follow its type and semicolon conventions.
   - Match the project's relative extension, alias, and export conventions. Do not mix `require` or `module.exports` into an ESM module or rewrite specifiers blindly.
   - Keep rendering pure: never mutate props, state, context, module state, or external systems during render.
   - Split a component when parts change for different reasons, need isolated state, or form a reusable semantic unit; do not split only to reduce line count.
   - Prefer `children` and focused slots over growing collections of boolean mode props.
4. Model state deliberately.
   - Keep state minimal, colocated, and normalized; calculate derived values during render.
   - Lift state only to the closest common owner and use a reducer when transitions form a coherent state machine.
   - Try props and composition before context. Use context for stable cross-cutting values or a well-defined shared subsystem, not as a default store.
   - Update objects and arrays immutably and use functional state updates when the next value depends on the previous value.
5. Use events, Effects, and data APIs correctly.
   - Put logic caused by a user interaction in its event handler.
   - Use an Effect only to synchronize with an external system; declare every reactive dependency and provide cleanup when the synchronization allocates or subscribes.
   - Prefer the framework's loaders, server data APIs, caches, and mutation primitives over ad hoc fetch Effects when available.
   - Prevent stale async results, duplicate submissions, and updates after cleanup.
6. Respect rendering and version boundaries.
   - Keep Server Components free of client-only Hooks and browser APIs; place the smallest practical interactive boundary behind `"use client"`.
   - Pass serializable data across server/client boundaries and keep secrets, privileged data access, and authorization on the server.
   - Use React 19 APIs only when the installed version and framework support them. Preserve compatible React 18 patterns otherwise.
7. Make the UI resilient and accessible.
   - Use semantic HTML, native controls, labels, keyboard behavior, visible focus, and appropriate accessible names before adding ARIA.
   - Use stable domain identifiers for list keys; never use array indexes when items can reorder, insert, or delete.
   - Represent pending, success, empty, validation, and unexpected error states without hiding failures.
   - Treat external HTML and URLs as untrusted; avoid `dangerouslySetInnerHTML` unless content is sanitized by an established boundary.
8. Verify proportionally to risk.
   - Add or update behavior-focused tests through the same public interactions users exercise.
   - Run focused tests, then the repository's required type-check, lint, test, build, and accessibility checks.
   - Check development warnings, hydration mismatches, effect cleanup, keyboard flows, and narrow or slow-network states when relevant.

## Optimize only with evidence

- Fix correctness, state placement, component boundaries, and unnecessary Effects before memoizing.
- Measure the interaction or render that is slow and identify the expensive work.
- Rely on an enabled React Compiler for routine memoization. Use `memo`, `useMemo`, or `useCallback` only for a demonstrated identity or computation requirement.
- Use `useTransition` or `useDeferredValue` for non-blocking rendering work, not to hide slow I/O or incorrect state modeling.
- Virtualize large collections only when rendering volume is measurably responsible for poor interaction performance.

## Consult the references

- Read [references/component-patterns.md](references/component-patterns.md) when implementing or refactoring ESM module boundaries, component APIs, state, Effects, lists, forms, or custom Hooks.
- Read [references/react-19-and-frameworks.md](references/react-19-and-frameworks.md) before using Actions, `useActionState`, `useOptimistic`, `ref` as a prop, `useEffectEvent`, React Compiler, Server Components, or Server Functions.

## Review in priority order

1. Incorrect behavior, render-phase side effects, stale async work, broken cleanup, security issues, or server/client data leaks.
2. Accessibility failures, hydration mismatches, unstable keys, invalid Hook usage, and missing error or pending states.
3. Redundant or duplicated state, Effect-driven data flow, oversized contexts, and unclear ownership.
4. Component APIs, coupling, testability, and maintainability.
5. Performance only when measurements or workload justify it.

When implementing, summarize behavior, component and state boundaries, version-specific choices, and verification. When reviewing, lead with actionable findings ordered by impact and cite exact locations. State explicitly when no material React issue is found.
