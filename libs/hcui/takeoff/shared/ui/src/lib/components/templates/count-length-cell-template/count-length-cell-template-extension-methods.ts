import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface CountLengthCellTemplateExtensionMethods extends MEPExtensionMethods {
    loadCellLookupData?: (cell: { data?: any; column?: Column }) => any;
}