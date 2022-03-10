import { MEPCellNotificationOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (cell: { data?: any; column?: Column }) => boolean;
  showCellNotification?: (cell: { data?: any; column?: Column }) => MEPCellNotificationOptions;
  loadCellLookupData?: (cell: { data?: any; column?: Column }) => any;
}

export const defaultCellManuallyChanged = (cell: { data?: any; column?: Column }): boolean =>
  cell.data[cell.column.dataField + 'ManuallyChanged'];

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: defaultCellManuallyChanged,
  showCellNotification: undefined,
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
