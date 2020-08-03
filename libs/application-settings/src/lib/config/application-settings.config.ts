import { LocalesRecord } from "@hcworkspace/data-models/estimate-models";

export interface ApplicationSettingsConfig {
  companySettingsURI: string;
  applicationSettingsURI: string;
  regionLocales: LocalesRecord;
}
