export type FilterSelectionState = Record<string, string[]>;

export type FilterAccessor<T> = (item: T) => unknown;

export type FilterAccessorMap<T> = Record<string, FilterAccessor<T>>;

function normalizeFilterValue(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = String(value);
  return normalized.length > 0 ? normalized : null;
}

/**
 * Applies all active section filters except one section. This supports cascading filter counts/options.
 */
export function applyFiltersExcept<T>(
  items: T[],
  state: FilterSelectionState,
  accessors: FilterAccessorMap<T>,
  excludeSectionId: string
): T[] {
  return items.filter((item) => {
    for (const [sectionId, accessor] of Object.entries(accessors)) {
      if (sectionId === excludeSectionId) {
        continue;
      }

      const selectedValues = state[sectionId] || [];
      if (selectedValues.length === 0) {
        continue;
      }

      const value = normalizeFilterValue(accessor(item));
      if (!value || !selectedValues.includes(value)) {
        return false;
      }
    }

    return true;
  });
}

export function countByAccessor<T>(items: T[], accessor: FilterAccessor<T>): Record<string, number> {
  const counts: Record<string, number> = {};

  items.forEach((item) => {
    const value = normalizeFilterValue(accessor(item));
    if (!value) {
      return;
    }

    counts[value] = (counts[value] || 0) + 1;
  });

  return counts;
}

export function uniqueValuesByAccessor<T>(items: T[], accessor: FilterAccessor<T>): string[] {
  const values = new Set<string>();

  items.forEach((item) => {
    const value = normalizeFilterValue(accessor(item));
    if (value) {
      values.add(value);
    }
  });

  return Array.from(values).sort();
}
