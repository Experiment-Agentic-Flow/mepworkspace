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
    groupProperties?: string[];
    itemTypes: string[];
    modelProperties?: string[];
  }
  export interface QuantityField {
    id: string;
    name: string;
  }