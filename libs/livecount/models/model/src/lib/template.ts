import { QuantityMappingDetail } from './add-model-details';

export interface Template {
  id: string;
  name: string;
  itemTypes: string[];
  modelProperties?: string[];
  quantityMappings: QuantityMappingDetail[];
  groupProperties: string[];
}

export enum TemplateOptions {
  saveAs = 'saveAs',
  saveChanges = 'saveChanges',
  discardChanges = 'discardChanges'
}
