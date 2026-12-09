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

/**
 * Unfinished pinned items lead the page, most recently pinned first;
 * completed items always belong under Done, even when pinned. Keep saved order in the active and done
 * sections. A pin holds until it is removed. Display only — saved data is
 * never rewritten.
 */
export function bucketListSections<T extends { done: boolean; pinned_at: string | null }>(items: T[]) {
  const isPinned = (item: T) => item.pinned_at !== null;
  const pinTime = (item: T) => {
    const t = Date.parse(item.pinned_at ?? "");
    return Number.isNaN(t) ? 0 : t;
  };
  return {
    pinned: items.filter((item) => isPinned(item) && !item.done).sort((a, b) => pinTime(b) - pinTime(a)),
    active: items.filter((item) => !isPinned(item) && !item.done),
    completed: items.filter((item) => item.done),
  };
}
