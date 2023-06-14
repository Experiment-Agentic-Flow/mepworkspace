import { QuantityTakeoffConfig } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { environment } from '../../environments/environment';

export const quantityTakeoffConfig: QuantityTakeoffConfig = {
  quantityTakeoffURI: environment.quantityTakeoffURI,
};
