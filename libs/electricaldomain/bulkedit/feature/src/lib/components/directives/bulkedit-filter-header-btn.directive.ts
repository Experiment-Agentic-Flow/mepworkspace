import { Directive, NgZone, OnDestroy, inject } from '@angular/core';

type FilterButtonEntry = { open: EventListener };

/**
 * Directive to add header-filter trigger buttons to filter-row cells in the bulk edit grid.
 * DevExtreme doesn't provide built-in buttons for this, and the entire filter row is clickable which can lead to accidental filter openings.
 * This directive adds explicit buttons to trigger the header filter, improving discoverability and preventing misclicks.
 * It also manages the lifecycle of these buttons, ensuring they are added/removed in sync with the grid's DOM changes.
 */
@Directive({
  selector: '[bulkeditFilterHeaderBtn]',
  standalone: true,
})
export class BulkEditFilterHeaderBtnDirective implements OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly buttons = new Map<HTMLElement, FilterButtonEntry>();
  private readonly dataCellSelector = 'td:not(.dx-command-select):not(.dx-datagrid-group-space)';

  /**
   * Syncs header-filter trigger buttons with the current filter-row DOM state.
   * Call after each DevExtreme contentReady / relevant optionChanged cycle.
   */
  sync(gridElement: HTMLElement, gridInstance?: any): void {
    this.ngZone.runOutsideAngular(() => this.doSync(gridElement, gridInstance));
  }

  /** Explicitly removes all buttons and detaches their listeners. */
  cleanup(): void {
    this.buttons.forEach((listeners, btn) => this.removeButton(btn, listeners));
    this.buttons.clear();
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  /**
   * Core logic to add/remove header filter trigger buttons based on the current filter-row cells in the grid.
   * @param gridElement The root element of the DevExtreme grid component
   * @param gridInstance Optional DevExtreme grid instance to check filter values
   */
  private doSync(gridElement: HTMLElement, gridInstance?: any): void {
        // Select all filter-row cells that are not command-select or group-space (which don't have header filters).
    const filterCells = gridElement.querySelectorAll<HTMLElement>(
      `.dx-datagrid-filter-row > ${this.dataCellSelector}`
    );

    // Track which buttons should remain based on the current filter cells.
    const seenButtons = new Set<HTMLElement>();

    // Iterate over each filter cell and ensure it has a header filter trigger button.
    filterCells.forEach((cellElement) => {
      // Get the aria-colindex to associate the button with the correct column.
      const ariaColIndex = cellElement.getAttribute('aria-colindex');

      // If aria-colindex is missing or not a valid number, we can't reliably associate the button with the correct column, so skip it.
      if (!ariaColIndex || !/^\d+$/.test(ariaColIndex)) return;
      
      const targetHeaderFilter = this.findHeaderFilterForFilterCell(gridElement, cellElement);
      if (!targetHeaderFilter) return;

      // Check if a button already exists for this cell.
      let trigger = cellElement.querySelector<HTMLSpanElement>('.bulkedit-filter-header-btn');

      // If not, create one and attach a click listener to open the header filter.
      if (!trigger) {
        trigger = document.createElement('span');
        trigger.className = 'dx-header-filter bulkedit-filter-header-btn';
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('tabindex', '0');
        cellElement.appendChild(trigger);

        // Event listener to open the header filter popup when the button is clicked.
        const openHeaderFilter: EventListener = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();

          this.findHeaderFilterForFilterCell(gridElement, cellElement)
            ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        };

        // Attach the click listener to the button and store the reference for later cleanup.
        trigger.addEventListener('click', openHeaderFilter);
        this.buttons.set(trigger, { open: openHeaderFilter });
      }

      // Update active state based on filter value
      if (gridInstance) {

        // aria-colindex is 1-based and includes the checkbox selection column (index 1) and DevExtreme's columnOption() is 0-based and counts only data columns, 
        // So aria-colindex 2 = first data column = DevExtreme index 0, hence offset of 2.
        const ARIA_TO_DXCOLUMN_OFFSET = 2;
        const colIndex = parseInt(ariaColIndex, 10) - ARIA_TO_DXCOLUMN_OFFSET;
        const filterValue = gridInstance.columnOption(colIndex, 'filterValue');
        const filterValues = gridInstance.columnOption(colIndex, 'filterValues');
        const hasFilter = (filterValue != null && filterValue !== '') ||
                          (Array.isArray(filterValues) && filterValues.length > 0);
        trigger.classList.toggle('filter-active', hasFilter);
      }

      seenButtons.add(trigger);
    });

    // Remove buttons whose cells are no longer present in the DOM.
    this.buttons.forEach((listeners, btn) => {
      if (!seenButtons.has(btn)) {
        this.removeButton(btn, listeners);
      }
    });
  }

  /**
   * Finds the matching header-filter icon for a filter-row cell within the same rendered table section.
   * DevExtreme can split headers into multiple tables; mapping by local cell index avoids crossing sections.
   */
  private findHeaderFilterForFilterCell(gridElement: HTMLElement, filterCell: HTMLElement): HTMLElement | null {
    const filterTable = filterCell.closest('table') ?? gridElement;
    const filterRow = filterCell.closest('tr');
    if (!filterRow) return null;

    const cellIndex = (filterCell as HTMLTableCellElement).cellIndex;
    if (cellIndex < 0) return null;

    const headerRows = Array.from(filterTable.querySelectorAll<HTMLElement>('.dx-header-row'));
    const leafHeaderRow = [...headerRows].reverse().find((row) =>
      row.querySelectorAll(`:scope > ${this.dataCellSelector} .dx-header-filter`).length > 0
    );
    if (!leafHeaderRow) return null;

    const headerCell = leafHeaderRow.children.item(cellIndex) as HTMLElement | null;
    return headerCell?.querySelector<HTMLElement>('.dx-header-filter') ?? null;
  }

  /**
   * Removes a header filter trigger button and detaches its event listener.
   * @param button The button element to remove
   */
  private removeButton(button: HTMLElement, { open }: FilterButtonEntry): void {
    button.removeEventListener('click', open);
    button.parentElement?.removeChild(button);
    this.buttons.delete(button);
  }
}
