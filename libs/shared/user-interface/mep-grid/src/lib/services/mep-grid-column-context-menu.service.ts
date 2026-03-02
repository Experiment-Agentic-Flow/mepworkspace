import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';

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

  addMenuItems(event: ContextMenuPreparingEvent, showSortMenuItems: boolean): void {
    if (event.target !== 'header' || !event.column) return;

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
