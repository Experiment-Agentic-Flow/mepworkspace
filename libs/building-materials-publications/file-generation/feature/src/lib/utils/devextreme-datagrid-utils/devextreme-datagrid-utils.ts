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
