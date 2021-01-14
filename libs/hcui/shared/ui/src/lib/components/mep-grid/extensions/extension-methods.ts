import dxDataGrid, { dxDataGridColumn } from 'devextreme/ui/data_grid';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (cell: { data?: any; component?: dxDataGrid; column?: dxDataGridColumn }) => boolean;
}

export const isCellManuallyChanged = (cell: {
  data?: any;
  component?: dxDataGrid;
  column?: dxDataGridColumn;
}): boolean => !isGroupingApplied(cell.component) && cell.data[cell.column.dataField + 'ManuallyChanged'];

export const isGroupingApplied = (component: dxDataGrid): boolean => {
  const groups = Array.from(Array(component.columnCount()).keys()).filter(
    (_, index) => component.columnOption(index).groupIndex != null
  );
  return groups.length > 0;
};

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: isCellManuallyChanged
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
