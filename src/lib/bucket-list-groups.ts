/** Keep saved ordering within each section without changing account data. */
export function bucketListGroups<T extends { done: boolean }>(items: T[]) {
  return {
    active: items.filter((item) => !item.done),
    completed: items.filter((item) => item.done),
  };
}

/** Case-insensitive title search; a blank query leaves the saved order untouched. */
export function filterBucketListItems<T extends { title: string }>(items: T[], query: string) {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return items;
  return items.filter((item) => item.title.toLocaleLowerCase().includes(needle));
}
