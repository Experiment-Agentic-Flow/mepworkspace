import { ReportTypes } from '../enums/report-types.enum';

export interface UploadResult {
  id: number;
  fileNames: string[];
  uploadedAt: Date;
  status: string;
  isTrainingData: boolean;
  statusDetail?: string;
  reports?: Report;
}

interface Report {
  type: ReportTypes;
  downloadUrl: string;
}
