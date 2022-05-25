export interface CopyJobRequest {
  oldJobId: string;
  newJobName: string;
  copyDrawings: boolean;
  copyAnnotations: boolean;
}