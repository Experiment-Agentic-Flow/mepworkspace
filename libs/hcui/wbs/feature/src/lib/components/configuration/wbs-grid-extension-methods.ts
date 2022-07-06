import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface WBSGridExtensionMethods extends MEPExtensionMethods {
  customerForestId: string;
  loadWbsLookUpData?: (cell: { data?: any; column?: Column }) => any;
}
