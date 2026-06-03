import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

export const hasFilterApplied = (dataGrid: DxDataGridComponent): boolean | undefined => {
  if (!dataGrid) {
    return;
  }

  return Boolean(dataGrid.instance?.getCombinedFilter());
};

export const hasSortingApplied = (dataGrid: DxDataGridComponent): boolean | undefined => {
  if (!dataGrid) {
    return;
  }

  const columns: DxDataGridTypes.Column[] = dataGrid.instance.getVisibleColumns();

  return columns?.some((col) => col?.sortOrder?.length > 0) ?? false;
};

export const clearAllFilters = (dataGrid: DxDataGridComponent): void => {
  if (!dataGrid) {
    return;
  }

  const columns: DxDataGridTypes.Column[] = dataGrid.instance.getVisibleColumns();

  columns.forEach((column: DxDataGridTypes.Column) => {
    dataGrid.instance.columnOption(column.dataField, 'filterValues', null);
    dataGrid.instance.columnOption(column.dataField, 'selectedFilterOperation', null);
    dataGrid.instance.columnOption(column.dataField, 'filterType', null);
  });

  dataGrid.instance.clearFilter();
};

export const clearAllSorting = (dataGrid: DxDataGridComponent): void => {
  if (!dataGrid) {
    return;
  }

  dataGrid.instance.clearSorting();
};
