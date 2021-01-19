import { dxDataGridColumn } from 'devextreme/ui/data_grid';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (cell: { data?: any; column?: dxDataGridColumn }) => boolean;
}

export const defaultCellManuallyChanged = (cell: {
  data?: any;
  column?: dxDataGridColumn;
}): boolean => cell.data[cell.column.dataField + 'ManuallyChanged'];

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: defaultCellManuallyChanged
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
