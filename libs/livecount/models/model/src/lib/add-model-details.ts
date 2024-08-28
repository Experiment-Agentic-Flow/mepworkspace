import { MappingQuantities } from '../../../../models/feature/src/lib/assets/default-data/mapping-quantities';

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
    type: string
}
export interface QuantityField {
  id: string;
  name: string;
}
export interface QuantityMappingDetail {
  quantityName: MappingQuantities;
  mappingFields: string[];
}