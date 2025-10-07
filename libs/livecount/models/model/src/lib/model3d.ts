import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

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
  groupingDefinition: string[];
  selectedItemTypes: string[];
  activeProperties: PsetDefinition[];
  fileDownloadUrl?: string;
  isModelConverted: boolean;
}

export enum StatusType {
  None,
  InProgress,
  Complete,
}

export const MODEL_3D_ACCEPTED_FILE_EXTENSIONS = ['ifc', 'skp', 'rvt', 'tekla'];

export interface add3DModelTakeoffItemsInput {
  id: string;
  referenceId: string;
  modelVersionId: string;
  connectFileId: string;
  estimateId: string;
  name: string;
  groupProperties: string[];
  selectedItemTypes: string[];
  activeProperties?: PsetDefinition[];
  thumbnailPath: string;
  createdDate: string;
  status: string;
  transactionId: string;
  notificationGroupId: string;
}
