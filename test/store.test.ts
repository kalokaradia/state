import { describe, expect, it, vi } from "vitest";
import { createStore } from "../src";

describe("createStore", () => {
  it("returns the initial state", () => {
    const store = createStore({ count: 0 });
    expect(store.getState()).toEqual({ count: 0 });
  });

  it("shallow-merges object updates", () => {
    const store = createStore({ count: 0, label: "counter" });
    store.setState({ count: 2 });
    expect(store.getState()).toEqual({ count: 2, label: "counter" });
  });

  it("supports updater functions", () => {
    const store = createStore({ count: 1 });
    store.setState((state) => ({ count: state.count + 1 }));
    expect(store.getState().count).toBe(2);
  });

  it("supports full replacement", () => {
    const store = createStore({ count: 1, label: "counter" });
    store.setState({ count: 4 }, { replace: true });
    expect(store.getState()).toEqual({ count: 4 });
  });

  it("notifies subscribers with current and previous state", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState({ count: 1 });

    expect(listener).toHaveBeenCalledWith(
      { count: 1 },
      { count: 0 },
    );
  });

  it("returns an unsubscribe function", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.setState({ count: 1 });

    expect(listener).not.toHaveBeenCalled();
  });

  it("does not notify when the shallow state is unchanged", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState({ count: 0 });

    expect(listener).not.toHaveBeenCalled();
  });

  it("notifies selector subscribers only when selection changes", () => {
    const store = createStore({ count: 0, name: "kaloka" });
    const listener = vi.fn();
    store.subscribeSelector((state) => state.count, listener);

    store.setState({ name: "kaloka State" });
    expect(listener).not.toHaveBeenCalled();

    store.setState({ count: 1 });
    expect(listener).toHaveBeenCalledWith(1, 0);
  });

  it("resets to the initial snapshot", () => {
    const store = createStore({ count: 0 });
    store.setState({ count: 10 });
    store.reset();

    expect(store.getState()).toEqual({ count: 0 });
  });
});
