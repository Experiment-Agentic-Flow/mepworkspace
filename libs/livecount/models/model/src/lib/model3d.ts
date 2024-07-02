import { QuantityMappingDetail } from "./add-model-details";

export interface Model3D {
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
}

export enum StatusType {
  None,
  InProgress,
  Complete,
}

export const MODEL_3D_ACCEPTED_FILE_EXTENSIONS = ['ifc', 'skp', 'rvt', 'tekla'];

export interface add3DModelTakeoffItemsInput {
  instanceId: string;
  referenceId: string;
  modelVersionId: string;
  estimateId: string;
  fileName: string;
  //After actual implementation of functionalities these fields should not be null
  groupProperties:string[];
  itemTypes :string[];
  modelProperties:string[];
  quantityMappings: QuantityMappingDetail[];
}
