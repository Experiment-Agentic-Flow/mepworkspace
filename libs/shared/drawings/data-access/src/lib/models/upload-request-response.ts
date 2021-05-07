  export interface UploadRequestResponse {
    conversionId: string,
    metadata: DrawingMetaData,
    sharedUploadUrl: string,
    uploaded: boolean,
    converted: boolean
  }
  
  export interface BulkUploadRequestResponse {
    index: number,
    uploadRequestResponse: UploadRequestResponse
  }
  
  export interface DrawingMetaData {
    conversionId: string,
    convertTo: string,
    drawingId: string,
    estimateId: string,
    fileName: string,
    pageNumber: number,
    storageName: string,
    userId: string,
    customerId: string,
    expectedPages: number
  }