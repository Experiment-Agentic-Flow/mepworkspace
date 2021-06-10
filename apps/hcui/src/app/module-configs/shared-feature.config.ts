import { SharedFeatureConfig } from '@hcworkspace/hcui/shared/feature';
import { environment } from '../../environments/environment';

export const sharedFeatureConfig: SharedFeatureConfig = {
  estimateLineItemURI: environment.estimateLineItemURI
};
