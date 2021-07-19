import { LocalesRecord, Product } from "@hcworkspace/data-models/estimate-models";

export interface ApplicationSettingsConfig {
  applicationSettingsURI: string;
  symbolPointsURI: string;
  regionLocales: LocalesRecord;
  productSkus: Product[];
  trialProductSkus: Product[];
}
