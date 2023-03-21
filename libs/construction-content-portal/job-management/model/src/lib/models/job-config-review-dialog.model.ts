import { JobConfigurationReviewModel } from "./job-config-review-model";

export interface JobConfigReviewDialog {
  name: string;
  flag: boolean;
  jobConfigReviewData: JobConfigurationReviewModel[]
}
