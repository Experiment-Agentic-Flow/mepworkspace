import { environment } from '../../environments/environment';
import { DistributorPricingDataAccessConfig } from '@hcworkspace/shared/content/distributor/pricing/data-access';

export const distributorPricingDataAccessConfig: DistributorPricingDataAccessConfig = {
  distributorPricingURI: environment.distributorPricingURI,
  contentPricingSignalrURI: environment.contentPricingSignalrURI,
};
