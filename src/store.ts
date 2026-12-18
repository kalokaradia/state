import type {
  EqualityFn,
  SetStateOptions,
  StateListener,
  StateObject,
  StateUpdater,
  Store,
} from "./types";

const shallowEqual = <T extends StateObject>(a: T, b: T): boolean => {
  if (Object.is(a, b)) return true;

  const aKeys = Object.keys(a) as (keyof T)[];
  const bKeys = Object.keys(b) as (keyof T)[];

  if (aKeys.length !== bKeys.length) return false;

  return aKeys.every((key) => Object.is(a[key], b[key]));
};

/**
 * Create a small external state store.
 *
 * State updates are shallow-merged by default. Nested objects should be
 * replaced immutably by the caller.
 */
export function createStore<T extends StateObject>(initialState: T): Store<T> {
  const initialSnapshot = { ...initialState };
  let state: T = { ...initialSnapshot };
  const listeners = new Set<StateListener<T>>();

  const getState = (): Readonly<T> => state;

  const notify = (previousState: T): void => {
    // Snapshot listeners so subscribing/unsubscribing during notification
    // does not alter the current notification pass.
    for (const listener of [...listeners]) {
      listener(state, previousState);
    }
  };

  const setState = (
    update: Partial<T> | T | StateUpdater<T>,
    options: SetStateOptions = {},
  ): void => {
    const previousState = state;
    const patch =
      typeof update === "function"
        ? (update as StateUpdater<T>)(previousState)
        : update;

    const nextState = options.replace
      ? ({ ...patch } as T)
      : ({ ...state, ...patch } as T);

    if (shallowEqual(state, nextState)) return;

    state = nextState;
    notify(previousState);
  };

  const subscribe = (listener: StateListener<T>): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const subscribeSelector = <U>(
    selector: (currentState: Readonly<T>) => U,
    listener: (value: U, previousValue: U) => void,
    equalityFn: EqualityFn<U> = Object.is,
  ): (() => void) => {
    let selectedValue = selector(state);

    return subscribe((nextState) => {
      const nextSelectedValue = selector(nextState);

      if (equalityFn(selectedValue, nextSelectedValue)) return;

      const previousSelectedValue = selectedValue;
      selectedValue = nextSelectedValue;
      listener(nextSelectedValue, previousSelectedValue);
    });
  };

  const reset = (): void => {
    setState({ ...initialSnapshot } as T, { replace: true });
  };

  return {
    getState,
    setState,
    subscribe,
    subscribeSelector,
    reset,
  };
}
