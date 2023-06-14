export interface UploadBomFileResponse {
    fileUrn: string;
    metadata: BomMetaData;
    sharedUploadUrl: string;
    metadataHeaderKey: string;
  }
  
  export interface BomMetaData {
    applicationName: string,
    customerId: string,
    fileName: string,
    sourceId: string,
    batchStatus: string,
    contentType: string,
    userId: string,
    uploadedUtc: string
  }
  