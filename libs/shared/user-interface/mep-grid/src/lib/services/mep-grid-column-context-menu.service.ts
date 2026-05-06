import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';
import { fromEvent, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Service to handle grid column context menu functionality.
 * Provides utilities for adding context menu items for individual columns or all columns.
 */
@Injectable({
  providedIn: 'root',
})
export class MepGridColumnContextMenuService {
  constructor(private translocoService: TranslocoService) {}

  fitColumn(component: any, columnId: string): void {
    component.columnOption(columnId, 'width', 'auto');
    component.updateDimensions();
  }

  fitAllColumns(component: any): void {
    const visibleColumns = component.getVisibleColumns();
    visibleColumns.forEach((col) => {
      if (col.type !== 'selection') {
        const colId = col.dataField || col.name;
        if (colId) {
          component.columnOption(colId, 'width', 'auto');
        }
      }
    });
    component.updateDimensions();
  }

  /**
   * Attaches a dblclick listener on the grid header separator zone.
   * When the user double-clicks within 8 px of a column edge, that column
   * is auto-fitted via the existing fitColumn method.
   * The listener tears down automatically when `destroyed$` emits.
   */
  setupColumnAutoFitOnSeparatorDblClick(gridElement: HTMLElement, component: any, destroyed$: Observable<void>): void {
    const THRESHOLD = 8;

    fromEvent<MouseEvent>(gridElement, 'dblclick')
      .pipe(takeUntil(destroyed$))
      .subscribe((event) => {
        // Must be somewhere inside the header area (works even if target is a separator div)
        const headerRow = (event.target as HTMLElement).closest<HTMLElement>('.dx-datagrid-headers .dx-header-row');
        if (!headerRow) return;
 
        // Find the header cell whose right edge is within THRESHOLD of the click
        const matchedCell = Array.from(headerRow.querySelectorAll<HTMLTableCellElement>('td')).find(
          (cell) => Math.abs(cell.getBoundingClientRect().right - event.clientX) <= THRESHOLD
        );

        if (!matchedCell) return;

        const column = component.getVisibleColumns()[matchedCell.cellIndex];
        if (!column || column.type) return; // skip command/selection columns

        this.fitColumn(component, column.dataField || column.name);
      });
  }

  addMenuItems(event: ContextMenuPreparingEvent, showSortMenuItems: boolean): void {
    if (event.target !== 'header' || !event.column) return;
    if (event.column.type === 'selection') return;

    if (showSortMenuItems) {
      const hasSorting = event.component.getVisibleColumns().some((col) => col.sortOrder !== undefined);

      event.items = [
        {
          icon: '/assets/shared/images/sort-ascending.svg',
          text: this.translocoService.translate('mepGrid.contextMenu.sortAscending'),
          onItemClick: () => {
            const columnId = event.column!.dataField || event.column!.name;
            event.component.columnOption(columnId!, 'sortOrder', 'asc');
          },
        },
        {
          icon: '/assets/shared/images/sort-descending.svg',
          text: this.translocoService.translate('mepGrid.contextMenu.sortDescending'),
          onItemClick: () => {
            const columnId = event.column!.dataField || event.column!.name;
            event.component.columnOption(columnId!, 'sortOrder', 'desc');
          },
        },
        {
          text: this.translocoService.translate('mepGrid.contextMenu.clearSorting'),
          disabled: !hasSorting,
          onItemClick: () => {
            event.component.clearSorting();
          },
        },
        {
          beginGroup: true,
          icon: '/assets/shared/images/unit-selector.svg',
          text: this.translocoService.translate(`mepGrid.contextMenu.fitContent`),
          onItemClick: () => {
            const columnId = event.column!.dataField || event.column!.name;
            this.fitColumn(event.component, columnId!);
          },
        },
        {
          text: this.translocoService.translate(`mepGrid.contextMenu.fitContentAllColumns`),
          onItemClick: () => {
            this.fitAllColumns(event.component);
          },
        },
      ];
    } else {
      event.items = [
        {
          text: this.translocoService.translate(`mepGrid.contextMenu.fitContent`),
          onItemClick: () => {
            const columnId = event.column!.dataField || event.column!.name;
            this.fitColumn(event.component, columnId!);
          },
        },
        {
          text: this.translocoService.translate(`mepGrid.contextMenu.fitContentAllColumns`),
          onItemClick: () => {
            this.fitAllColumns(event.component);
          },
        },
      ];
    }
  }
}
