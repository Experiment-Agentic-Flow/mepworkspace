import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface QuantityTakeoffGridExtensionMethods extends MEPExtensionMethods {
  takeoffQuantityCellLookupData?: (cell: { data?: any; column?: Column }) => any;
  highlightText?: (cell: { data?: any; column?: Column }) => boolean;
  customCellDisplayValue?: (cell: { data?: any; column?: Column }) => string;
}
