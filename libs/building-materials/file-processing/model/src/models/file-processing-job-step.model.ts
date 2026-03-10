import { FileProcessingJobStepName, FileProcessingJobStepStatus } from '../enums/file-processing-job-step.enum';

export interface FileProcessingJobStep {
  name: FileProcessingJobStepName;
  status: FileProcessingJobStepStatus;
}
