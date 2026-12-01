/** Keep saved ordering within each section without changing account data. */
export function bucketListGroups<T extends { done: boolean }>(items: T[]) {
  return {
    active: items.filter((item) => !item.done),
    completed: items.filter((item) => item.done),
  };
}