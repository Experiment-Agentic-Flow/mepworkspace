import { JobConfigurationModel } from "./job-config-model";

export interface AddNewHeaderDialog {
  flag: boolean;
  newHeaderData: JobConfigurationModel;
  jobConfigData: JobConfigurationModel[];
}
