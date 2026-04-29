import { Country, Currency, FileJobPriority, FileJobStatus, FileJobStepName } from '../enums';
import { FileJobStep } from './file-job-step.model';
import { TransformationSummary } from './transformation-summary.model';

export interface FileJob {
  fileId: string;
  fileNo: number;
  fileName: string;
  manufacturerName: string;
  status: FileJobStatus;
  statusDetail?: string;
  activeStep?: FileJobStepName | null;
  steps: FileJobStep[];
  priority: FileJobPriority;
  priceEffectiveAt?: string;
  updatedAt: string;
  uploadedBy: string;
  countries: Country[];
  currency?: Currency;
  manufacturerUccNumber: string;
  assignedTo: string;
  uploadedAt: string;
  transformationSummary?: TransformationSummary;
}
