import { MappingQuantities } from '../../../feature/src/lib/assets/default-data/mapping-quantities';

export interface AddModelDetails {
  id: string;
  projectId?: string;
  customerId?: string;
  estimateId: string;
  connectFileId: string;
  name: string;
  thumbnailPath: string;
  createdDate: string;
  status: string;
  versionId?: string;
  groupProperties: string[];
  itemTypes: string[];
  modelProperties: string[];
  quantityMappings: QuantityMappingDetail[];
  isMetricJob: boolean;
}
export interface PropertyInfo {
  id: string;
  name: string;
  setName: string;
  type: string;
}
export interface SelectedQuantityFieldMapping {
  id: keyof typeof MappingQuantities;
  name: MappingQuantities;
  mappingFields: string[];
}
export interface QuantityMappingDetail {
  quantityName: keyof typeof MappingQuantities;
  mappingFields: string[];
}

export enum ReferenceObjectPsetProperties {
  FileFormat = 'File Format',
  CommonType = 'Common Type',
  GuidIFC = 'GUID (IFC)',
  GuidMS = 'GUID (MS)',
}

export enum ProductPsetProperties {
  ProductName = 'Product Name',
  ProductDescription = 'Product Description',
  ProductObjectType = 'Product Object Type',
  OwningUser = 'Owning User',
  CreationDate = 'Creation Date',
  LastModifiedDate = 'Last Modified Date',
  ChangeAction = 'Change Action',
  State = 'State',
  Application = 'Application',
}

export enum PresentationLayersPsetProperties {
  Layer = 'Layer',
}

export enum AdditionalPsets {
  ReferenceObject = 'Reference Object',
  PresentationLayers = 'Presentation Layers',
  Product = 'Product',
}
