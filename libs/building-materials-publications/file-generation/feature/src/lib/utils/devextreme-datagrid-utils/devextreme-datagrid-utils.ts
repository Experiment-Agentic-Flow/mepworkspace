import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

export const hasFilterApplied = (dataGrid: DxDataGridComponent): boolean | undefined => {
  if (!dataGrid) {
    return;
  }

  return Boolean(dataGrid.instance?.getCombinedFilter());
};

export const hasSortingApplied = (event: DxDataGridTypes.OptionChangedEvent): boolean | undefined => {
  if (!event) {
    return;
  }

  return event.fullName?.includes('sortOrder');
};
