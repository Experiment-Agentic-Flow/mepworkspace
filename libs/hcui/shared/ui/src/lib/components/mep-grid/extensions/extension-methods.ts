import { MEPCellNotificationOptions } from '@hcworkspace/hcui/shared/ui';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (cell: { data?: any; column?: dxDataGridColumn }) => boolean;
  showCellNotification?: (cell: { data?: any; column?: dxDataGridColumn }) => MEPCellNotificationOptions;
}

export const defaultCellManuallyChanged = (cell: { data?: any; column?: dxDataGridColumn }): boolean =>
  cell.data[cell.column.dataField + 'ManuallyChanged'];

// export const defaultMissingNotification = (cell: { data: any; column?: dxDataGridColumn }): boolean =>
//   !(cell.data[cell.column.dataField] > 0);

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: defaultCellManuallyChanged,
  showCellNotification: undefined,
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
