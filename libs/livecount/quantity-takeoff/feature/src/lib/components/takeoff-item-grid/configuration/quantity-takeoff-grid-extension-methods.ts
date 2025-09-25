import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface QuantityTakeoffGridExtensionMethods extends MEPExtensionMethods {
  customCellDisplayValue?: (cell: { data?: any; column?: Column }) => string;
  shouldDisplayAnnotationLinkIcon?: (cell: { data?: any }) => boolean;
}
