export interface Model3D {
  id: string;
  projectId?: string;
  customerId?: string;
  estimateId: string;
  name: string;
  thumbnailPath: string;
  createdDate: string;
  status: string;
}

export enum StatusType {
  None,
  InProgress,
  Complete,
}
