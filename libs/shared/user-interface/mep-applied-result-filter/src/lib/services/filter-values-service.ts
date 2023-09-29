import { Injectable } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FilterValuesService {
  public filterChanged$: Subject<DxDataGridComponent> = new Subject<DxDataGridComponent>();

  constructor() {}

  getFilterValues(dxGrid: DxDataGridComponent) {
    const result = new Map<string, string[]>();

    const store = dxGrid.instance.getDataSource().store();
    const columns = dxGrid.instance.getVisibleColumns();

    columns.forEach((column) => {
      const filterType = column.filterType;
      const filterValues = column.filterValues;

      if (filterValues) {
        const displayValue = (value: any) => (value !== null ? value.toString() : column.caption + ' (Blanks)');

        if (filterType && filterType.toLowerCase() === 'exclude') {
          store.load({ group: column.dataField }).then((loadResult) => {
            if (Array.isArray(loadResult)) {
              var newFilterValues = loadResult
                .map((group) => group.key)
                .filter((value) => !filterValues.includes(value));
              result.set(
                column.caption,
                newFilterValues.map((value) => displayValue(value))
              );
            }
          });
        } else {
          result.set(
            column.caption,
            filterValues.map((value) => displayValue(value))
          );
        }
      }
    });

    return result;
  }

  clearFilter(dxGrid: DxDataGridComponent, columnName: string = null, columnValue: string = null): void {
    if (columnValue && columnValue.includes('(Blanks)')) {
      columnValue = null;
    }

    if (columnName) {
      const column = dxGrid.instance.columnOption(columnName);

      const filterType = column.filterType;

      if (column.filterValues) {
        if (filterType && filterType.toLowerCase() === 'exclude') {
          dxGrid.instance
            .getDataSource()
            .store()
            .load({ group: column.dataField })
            .then((loadResult) => {
              if (Array.isArray(loadResult)) {
                const allFilterValues = loadResult.map((group) => group.key);

                if (allFilterValues.length === column.filterValues.length + 1) {
                  //all excluded values have been removed so we reset the filter value
                  //otherwise no data will be displayed because all data are excluded
                  dxGrid.instance.columnOption(column.dataField, 'filterValues', null);
                } else {
                  if (!column.filterValues.includes(columnValue)) {
                    column.filterValues.push(columnValue);
                  }
                }
              }
            });
        } else {
          const index = column.filterValues.indexOf(columnValue);
          if (index !== -1) {
            column.filterValues.splice(index, 1);
          }
        }
      }

      dxGrid.instance.refresh();
      this.filterChanged$.next(dxGrid);
    } else {
      dxGrid.instance.clearFilter();
    }
  }
}