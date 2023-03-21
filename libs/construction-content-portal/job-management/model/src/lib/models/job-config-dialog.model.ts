import { JobConfigurationModel } from "./job-config-model";

export interface JobConfigDialog {
  name: string;
  flag: boolean;
  jobConfigData: JobConfigurationModel[]
}
