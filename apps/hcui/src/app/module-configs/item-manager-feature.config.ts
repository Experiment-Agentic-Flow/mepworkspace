
import { environment } from '../../environments/environment';
import { ItemManagerFeatureConfig } from "@hcworkspace/hcui/item-manager/feature";

export const itemManagerFeatureConfig: ItemManagerFeatureConfig = {
  regionsIndustriesConfig: environment.workbenchRegionsIndustriesConfig,
};
