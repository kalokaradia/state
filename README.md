# @kaloka/state

A tiny, type-safe state store for JavaScript and TypeScript. No runtime dependencies.

## Install

```bash
npm install @kaloka/state
```

## Quick start

```ts
import { createStore } from "@kaloka/state";

const counter = createStore({ count: 0 });

counter.subscribe((state, previousState) => {
  console.log(previousState.count, "->", state.count);
});

counter.setState({ count: 1 });
counter.setState((state) => ({ count: state.count + 1 }));

console.log(counter.getState().count); // 2
```

## API

### `createStore(initialState)`

Creates an independent store.

### `getState()`

Returns the current state snapshot.

### `setState(update, options?)`

Accepts a partial object or updater function. Updates are shallow-merged by default.

```ts
store.setState({ count: 2 });
store.setState((state) => ({ count: state.count + 1 }));

// Replace the complete state instead of merging:
store.setState({ count: 0 }, { replace: true });
```

### `subscribe(listener)`

Runs after each actual shallow state change. Returns an unsubscribe function.

```ts
const unsubscribe = store.subscribe((state, previousState) => {
  console.log(state, previousState);
});

unsubscribe();
```

### `subscribeSelector(selector, listener, equalityFn?)`

Subscribes to one selected value. The listener only runs when that value changes.

```ts
const unsubscribe = store.subscribeSelector(
  (state) => state.count,
  (count, previousCount) => {
    console.log(`${previousCount} -> ${count}`);
  },
);
```

An optional equality function can be passed as the third argument.

### `reset()`

Restores a shallow copy of the original initial state.

## Notes

- Updates are shallow merges. Replace nested objects/arrays immutably.
- The store does not freeze state. Treat snapshots as read-only.
- `getState()` and listeners expose `Readonly<T>` at the type level.
- This package is framework-agnostic. React/Vue/Svelte adapters can be added separately.

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## License

MIT
