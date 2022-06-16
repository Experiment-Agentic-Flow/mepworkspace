import { MepFeatureConfig } from "@hcworkspace/ecui/mepfeature";
import { environment } from "../../environments/environment";

export const mepFeatureConfig: MepFeatureConfig = {
  featureFlagURI: environment.featureFlagURI
}
