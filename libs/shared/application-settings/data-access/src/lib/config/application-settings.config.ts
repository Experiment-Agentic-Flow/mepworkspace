import { Product } from "@hcworkspace/data-models/estimate-models";
import { LocalesRecord } from "@hcworkspace/shared/application-settings/model";

export interface ApplicationSettingsConfig {
  applicationSettingsURI: string;
  regionLocales: LocalesRecord;
  applicationHome: string;
  symbolPointsURI: string;
  productSkus: Product[];
  trialProductSkus: Product[];
}
