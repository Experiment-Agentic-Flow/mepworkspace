import { MepFeatureConfig } from '@hcworkspace/shared/feature-flags/data-access';
import { environment } from '../../environments/environment';

export const mepFeatureConfig: MepFeatureConfig = {
  featureFlagURI: environment.featureFlagURI,
};
