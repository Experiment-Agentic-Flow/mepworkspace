import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';
import { PropertyType } from '@hcworkspace/livecount/models/model';

export interface QuantityTakeoffGridExtensionMethods extends MEPExtensionMethods {
  customCellDisplayValue?: (cell: { data?: any; column?: Column }) => string;
  
  // Returns the PropertyType for the given cell. If undefined, no annotation link icon will be displayed.
  getQuantityCellPropertyType?: (cell: { data?: any; column?: Column }) => PropertyType | undefined;
}
