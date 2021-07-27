import { MEPCellNotificationOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (cell: { data?: any; column?: dxDataGridColumn }) => boolean;
  showCellNotification?: (cell: { data?: any; column?: dxDataGridColumn }) => MEPCellNotificationOptions;
  loadCellLookupData?: (cell: { data?: any; column?: dxDataGridColumn }) => any;
}

export const defaultCellManuallyChanged = (cell: { data?: any; column?: dxDataGridColumn }): boolean =>
  cell.data[cell.column.dataField + 'ManuallyChanged'];

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: defaultCellManuallyChanged,
  showCellNotification: undefined,
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
