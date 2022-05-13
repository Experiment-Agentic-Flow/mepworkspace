export interface CopyJobRequest {
  oldJobId: string;
  newJobId: string;
  newJobName: string;
  copyDrawings: boolean;
  copyAnnotations: boolean;
}