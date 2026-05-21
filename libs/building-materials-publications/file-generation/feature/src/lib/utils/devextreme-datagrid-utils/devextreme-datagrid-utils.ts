import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

const hasFilterApplied = (dataGrid: DxDataGridComponent): boolean | undefined => {
  if (!dataGrid) {
    return;
  }

  return Boolean(dataGrid?.instance?.getCombinedFilter());
};

const hasSortingApplied = (event: DxDataGridTypes.OptionChangedEvent): boolean | undefined => {
  if (!event) {
    return;
  }

  return event?.fullName?.includes('sortOrder');
};

export const devextremeDatagridUtils = {
  hasFilterApplied,
  hasSortingApplied,
};
