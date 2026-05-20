import { FileJobStepName, FileJobStepStatus } from '../enums';

export interface FileJobStep {
  name: FileJobStepName;
  status: FileJobStepStatus;
  statusDetail?: string;
}
