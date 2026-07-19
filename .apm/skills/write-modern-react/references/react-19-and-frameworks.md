# React 19 and framework-aware patterns

Use this reference only after inspecting the installed React version and framework documentation. Do not copy a React 19 pattern into React 18 or assume that a framework supports every React canary or server feature.

## React Actions

In React 19, use Actions for mutations when the framework and surrounding form architecture support them. `useActionState` coordinates the returned state and pending status; `useOptimistic` can display a temporary result while the Action runs.

- Return expected validation failures as typed state the UI can render.
- Throw unexpected failures so the nearest error boundary can handle them.
- Prevent duplicate or conflicting mutations according to the product's rules.
- Keep authorization and trusted validation on the server even when client validation improves feedback.
- Prefer progressive form behavior when the framework supports Server Functions and pre-hydration submissions.

Do not replace a straightforward local event handler with an Action merely because React 19 is installed.

## Refs across versions

React 19 function components can receive `ref` as a prop. Use that pattern for new React 19 code when a ref is genuinely part of the component contract.

For React 18 compatibility, keep `forwardRef`. Do not migrate a shared library to React 19-only ref behavior without checking its supported peer dependency range and declaration output.

Expose the smallest imperative surface. Prefer normal props and DOM composition before `useImperativeHandle`.

## Effect Events

React 19.2 provides `useEffectEvent` for non-reactive logic that must be invoked from an Effect while reading current props or state.

- Use it only with a supported React version and eslint plugin.
- Do not use it to silence a dependency that should cause resynchronization.
- Invoke Effect Events only from Effects, not as general event handlers or values passed across component boundaries.

## React Compiler

When the project enables React Compiler, keep render logic pure and let the compiler perform routine memoization.

- Do not add or enable the compiler without an explicit project decision.
- Do not remove existing `memo`, `useMemo`, or `useCallback` mechanically; verify behavior and compilation output.
- Keep manual memoization when identity is an intentional contract or measurement shows a real need.
- Follow compiler diagnostics and `eslint-plugin-react-hooks` rules instead of bypassing them.

## Server and Client Components

Server Components require framework integration. There is no `"use server"` marker for a Server Component; `"use server"` marks Server Functions.

- Keep data access, secrets, and privileged operations on the server.
- Use `"use client"` only at the smallest module boundary that needs state, Effects, event handlers, browser APIs, or client-only libraries.
- Pass serializable props from Server Components to Client Components.
- Compose a Client Component inside a Server Component instead of moving an entire route to the client for one interaction.
- Avoid importing server-only modules into the client graph.
- Expect rendering to occur in different environments and at different times; keep render output deterministic to prevent hydration mismatches.

## Framework data and errors

Prefer the framework's routing, loading, caching, revalidation, mutation, metadata, and error-boundary conventions. React primitives do not replace framework contracts.

Place expected domain failures near the interaction that can recover from them. Place unexpected failures behind the nearest useful error boundary and provide a retry or navigation path when appropriate. Use Suspense only around work that actually integrates with Suspense in the selected framework.
