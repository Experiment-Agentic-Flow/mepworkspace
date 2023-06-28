export interface Model3D {
    id: string;
    name: string;
    thumbnailPath: string;
    estimateId: string;
    createdDate: string;
    status: StatusType;
  }

  export enum StatusType {
    None,
    InProgress,
    Complete,
  }
  