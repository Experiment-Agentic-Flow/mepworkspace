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
  groupProperties: string[];
  itemTypes: string[];
  modelProperties: string[];
}

export enum StatusType {
  None,
  InProgress,
  Complete,
}

export const MODEL_3D_ACCEPTED_FILE_EXTENSIONS = ['ifc', 'skp', 'rvt', 'tekla'];

export interface add3DModelTakeoffItemsInput {
  id: string;
  instanceId: string;
  referenceId: string;
  modelVersionId: string;
  connectFileId: string;
  estimateId: string;
  name: string;
  groupProperties: string[];
  itemTypes: string[];
  modelProperties: string[];
  thumbnailPath: string;
  createdDate: string;
  status: string;
}
