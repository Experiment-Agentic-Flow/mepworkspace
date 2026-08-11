/**
 * Creates an expandable row state manager for maintaining bold/expanded styling
 * through sorting, filtering, and other grid operations.
 *
 * @param sharedExpandedKeys - Optional external Set shared across all hierarchy levels.
 *   When provided, expand/collapse events update the shared Set so that recreated
 *   child grids (after sort) can restore their state from it.
 * @returns Object with event handlers and state management for row expansion
 */
export function createExpandRowManager(sharedExpandedKeys?: Set<string>) {
  const expandedRowKeys = sharedExpandedKeys ?? new Set<string>();

  return {
    expandedRowKeys,

    /**
     * Handle row expansion: adds row to expanded set and applies styling
     */
    onRowExpanded: (e: any): void => {
      expandedRowKeys.add(e.key);
      const rowIndex = e.component.getRowIndexByKey(e.key);
      const rowElements = e.component.getRowElement(rowIndex);
      rowElements?.forEach((el: HTMLElement) => el.classList.add('row-expanded'));
    },

    /**
     * Handle row collapse: removes row from expanded set and removes styling
     */
    onRowCollapsed: (e: any): void => {
      expandedRowKeys.delete(e.key);
      const rowIndex = e.component.getRowIndexByKey(e.key);
      const rowElements = e.component.getRowElement(rowIndex);
      rowElements?.forEach((el: HTMLElement) => el.classList.remove('row-expanded'));
    },
  };
}
