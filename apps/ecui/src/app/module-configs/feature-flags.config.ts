import { MepFeatureConfig } from '@hcworkspace/shared/feature-flags/data-access';
import { environment } from '../../environments/environment';

export const featureFlagsConfig: MepFeatureConfig = {
  featureFlagURI: environment.featureFlagURI,
};
