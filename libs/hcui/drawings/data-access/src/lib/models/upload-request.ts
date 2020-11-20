export interface UploadRequest {
    cloudUrl : string,
    convertTo : string,
    files: File[],
    estimateId: string
  }