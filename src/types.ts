export type StateObject = Record<string, unknown>;

export type StateUpdater<T extends StateObject> = (
  state: Readonly<T>,
) => Partial<T> | T;

export type StateListener<T extends StateObject> = (
  state: Readonly<T>,
  previousState: Readonly<T>,
) => void;

export type EqualityFn<T> = (a: T, b: T) => boolean;

export interface SetStateOptions {
  /**
   * Replace the entire state instead of shallow-merging the update.
   * Defaults to false.
   */
  replace?: boolean;
}

export interface Store<T extends StateObject> {
  /** Get the current state snapshot. */
  getState(): Readonly<T>;

  /**
   * Update state with a partial object or updater function.
   * Updates are shallow-merged by default.
   */
  setState(
    update: Partial<T> | T | StateUpdater<T>,
    options?: SetStateOptions,
  ): void;

  /** Subscribe to every state change. Returns an unsubscribe function. */
  subscribe(listener: StateListener<T>): () => void;

  /**
   * Subscribe to a selected value. The listener runs only when the selected
   * value changes according to the equality function.
   */
  subscribeSelector<U>(
    selector: (state: Readonly<T>) => U,
    listener: (value: U, previousValue: U) => void,
    equalityFn?: EqualityFn<U>,
  ): () => void;

  /** Restore the initial state snapshot. */
  reset(): void;
}
