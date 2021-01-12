import { MEPColumnOptions } from '../options/column-options';

export interface MEPExtensionMethods {
  isCellManuallyChanged?: (data: any, column: MEPColumnOptions) => boolean;
}

export const isCellManuallyChanged = (data: any, column: MEPColumnOptions) =>
  data[column.dataField + 'ManuallyChanged'];

export const defaultMEPExtensionMethods: MEPExtensionMethods = {
  isCellManuallyChanged: isCellManuallyChanged
};

export const createExtensionMethods = (methods?: Partial<MEPExtensionMethods>): MEPExtensionMethods => {
  return { ...defaultMEPExtensionMethods, ...methods };
};
