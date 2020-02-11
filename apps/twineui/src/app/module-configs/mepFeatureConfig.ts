import { MepFeatureConfig } from "@hcworkspace/mepfeature";
import { environment } from "../../environments/environment";

export const mepFeatureConfig: MepFeatureConfig = {
  featureFlagURI: environment.featureFlagURI
}
