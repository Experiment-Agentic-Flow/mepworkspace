import { LocalesRecord } from "@hcworkspace/shared/application-settings/model";

export interface ApplicationSettingsConfig {
  applicationSettingsURI: string;
  regionLocales: LocalesRecord;
  applicationHome: string;
}
