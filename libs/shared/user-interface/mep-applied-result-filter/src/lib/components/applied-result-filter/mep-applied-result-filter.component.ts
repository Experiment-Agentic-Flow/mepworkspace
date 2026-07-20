import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MEPAppliedResultFilter } from '../../models/mep-applied-result-filter';
import {
  MEPAppliedResultFilterComponentConfig,
  createMEPAppliedResultFilterComponentConfig,
} from '../../models/mep-applied-result-filter-component-config';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-applied-result-filter',
  templateUrl: './mep-applied-result-filter.component.html',
  styleUrls: ['./mep-applied-result-filter.component.scss'],
  standalone: false,
})
export class MEPAppliedResultFilterComponent implements OnInit {
  @Input() appliedResultFilters: Array<MEPAppliedResultFilter> = [];
  @Input() config: MEPAppliedResultFilterComponentConfig;
  @Input() gridOptions: MEPGridOptions;
  gridInstance: dxDataGrid;
  appliedResultFilterConfig: MEPAppliedResultFilterComponentConfig;
  readonly translationBaseSelector = 'appliedResultFilter';

  ngOnInit() {
    this.appliedResultFilterConfig = createMEPAppliedResultFilterComponentConfig(this.config);

    this.gridOptions.onOptionChanged = (e) => this.onOptionChanged(e);
  }

  clearFilter(filterId: string): void {
    const filter = this.appliedResultFilters.find((x) => x.id === filterId);
    if (filter) {
      this.clearFilterValue(filter.filterKey, filter.filterText);
    } else {
      this.clearFilterValue();
    }
  }

  onOptionChanged(e: { component: dxDataGrid; fullName: string }) {
    if (!this.gridInstance) {
      this.gridInstance = e.component.instance();
    }

    if (e.fullName) {
      if (e.fullName.toLowerCase().indexOf('filter') !== -1 || e.fullName.toLowerCase().indexOf('datasource') !== -1) {
        this.appliedResultFilters = this.mapAppliedFilters(this.getFilterValues());
      }
    }
  }

  mapAppliedFilters(filterMap: Map<string, string[]>): MEPAppliedResultFilter[] {
    let result = [];

    let i = 0;
    filterMap.forEach((values, key) => {
      values.forEach((value) => {
        result.push({
          filterKey: key,
          id: i.toString(),
          filterText: value,
        });
        i++;
      });
    });

    return result;
  }

  getFilterValues() {
    const result = new Map<string, string[]>();

    const store = this.gridInstance.getDataSource()?.store();
    const columns = this.gridInstance.getVisibleColumns();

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

  clearFilterValue(columnName: string = null, columnValue: string = null): void {
    if (columnValue && columnValue.includes('(Blanks)')) {
      columnValue = null;
    }

    if (columnName) {
      const column = this.gridInstance.columnOption(columnName);

      const filterType = column.filterType;

      if (column.filterValues) {
        if (filterType && filterType.toLowerCase() === 'exclude') {
          this.gridInstance
            .getDataSource()
            .store()
            .load({ group: column.dataField })
            .then((loadResult) => {
              if (Array.isArray(loadResult)) {
                const allFilterValues = loadResult.map((group) => group.key);

                if (allFilterValues.length === column.filterValues.length + 1) {
                  //all excluded values have been removed so we reset the filter value
                  //otherwise no data will be displayed because all data are excluded
                  this.gridInstance.columnOption(column.dataField, 'filterValues', null);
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

      this.gridInstance.refresh();
      this.appliedResultFilters = this.mapAppliedFilters(this.getFilterValues());
    } else {
      this.gridInstance.clearFilter();
    }
  }
}
