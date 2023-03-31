import { JobConfigurationModel } from "./job-config-model";

export interface JobConfigReworkDialog {
  name: string;
  flag: boolean;
  jobConfigData: JobConfigurationModel[]
}
