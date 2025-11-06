import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Column } from 'devextreme/ui/data_grid';

export interface WbsCellTemplateExtensions extends MEPExtensionMethods {
    isWbsCellReadOnly?: (cell: { data?: any; column?: Column }) => boolean;
    isWbsCellHidden?: (cell: { data?: any; column?: Column }) => boolean;
}