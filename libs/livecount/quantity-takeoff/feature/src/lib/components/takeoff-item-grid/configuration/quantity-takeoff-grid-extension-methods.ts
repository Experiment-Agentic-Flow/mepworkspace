import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';
import { PropertyType } from '@hcworkspace/livecount/models/model';

export interface QuantityTakeoffGridExtensionMethods extends MEPExtensionMethods {
  customCellDisplayValue?: (cell: { data?: any; column?: Column }) => string;
  // Returns a PropertyType when the annotation icon should be shown for a specific property,
  // or undefined when the icon should not be shown.
  shouldDisplayAnnotationLinkIcon?: (cell: { data?: any; column?: Column }) => PropertyType | undefined;
}
