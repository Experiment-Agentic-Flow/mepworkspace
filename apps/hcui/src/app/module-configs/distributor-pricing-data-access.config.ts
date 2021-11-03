import { environment } from '../../environments/environment';
import { DistributorPricingDataAccessConfig } from '@hcworkspace/shared/content/distributor/pricing/data-access';

export const distributorPricingDataAccessConfig: DistributorPricingDataAccessConfig = {
    publishItemsDistributorPricingURI: environment.publishItemsDistributorPricingURI,
};
