export interface UploadRequestResponse {
    conversionId: string,
    metadata : string,
    sharedUploadUrl : string
  }

  export interface BulkUploadRequestResponse {
    index: number,
    uploadRequestResponse: UploadRequestResponse
  }