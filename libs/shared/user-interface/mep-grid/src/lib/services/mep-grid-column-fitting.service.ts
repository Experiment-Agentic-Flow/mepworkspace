import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ContextMenuPreparingEvent } from 'devextreme/ui/data_grid';

/**
 * Service to handle grid column auto-fitting functionality.
 * Provides utilities for fitting individual columns or all columns to their content.
 */
@Injectable({
  providedIn: 'root',
})
export class MepGridColumnFittingService {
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

  addMenuItems(event: ContextMenuPreparingEvent): void {
    if (event.target !== 'header' || !event.column) return;

    event.items = [
      {
        text: this.translocoService.translate('mepGrid.contextMenu.sortAscending'),
        onItemClick: () => {
          const columnId = event.column!.dataField || event.column!.name;
          event.component.columnOption(columnId!, 'sortOrder', 'asc');
        },
      },
      {
        text: this.translocoService.translate('mepGrid.contextMenu.sortDescending'),
        onItemClick: () => {
          const columnId = event.column!.dataField || event.column!.name;
          event.component.columnOption(columnId!, 'sortOrder', 'desc');
        },
      },
      {
        text: this.translocoService.translate('mepGrid.contextMenu.clearSorting'),
        onItemClick: () => {
          event.component.clearSorting();
        },
      },
      {
        text: this.translocoService.translate(`mepGrid.contextMenu.bestFit`),
        onItemClick: () => {
          const columnId = event.column!.dataField || event.column!.name;
          this.fitColumn(event.component, columnId!);
        },
      },
      {
        text: this.translocoService.translate(`mepGrid.contextMenu.bestFitAllColumns`),
        onItemClick: () => {
          this.fitAllColumns(event.component);
        },
      },
    ];
  }
}
