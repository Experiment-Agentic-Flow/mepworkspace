import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface TakeoffAuditTrailGridExtensionMethods extends MEPExtensionMethods {
  lengthAndCountCellLookupData?: (cell: { data?: any; column?: Column }) => any;
  loadWbsLookUpData?: (cell: { data?: any; column?: Column }) => any;
}
