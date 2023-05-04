import { CustomItemsConfig } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { environment } from '../../environments/environment';

export const customItemsConfig: CustomItemsConfig = {
  estimateLineItemURI: environment.estimateLineItemURI,
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
};
