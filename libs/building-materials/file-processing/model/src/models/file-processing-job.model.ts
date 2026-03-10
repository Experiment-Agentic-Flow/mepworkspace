import { Country, Currency, JobPriority, FileProcessingJobStatus, FileProcessingJobStepName } from '../enums';
import { FileProcessingJobStep } from './file-processing-job-step.model';

export interface FileProcessingJob {
  id: string;
  fileNo: number;
  fileName: string;
  manufacturerName: string;
  status: FileProcessingJobStatus;
  statusDetail?: string;
  activeStep?: FileProcessingJobStepName | null;
  steps: FileProcessingJobStep[];
  priority: JobPriority;
  priceEffectiveAt?: string;
  updatedAt: string;
  uploadedBy: string;
  countries: Country[];
  currency?: Currency;
  ucc: string;
  assignedTo: string;
  uploadedAt: string;
}
