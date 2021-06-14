import { environment } from '../../environments/environment';
import { CloseoutConfig } from '@hcworkspace/hcui/closeout/data-access';

export const closeoutConfig: CloseoutConfig = {
  closeoutURI: environment.closeoutURI,
  estimateLineItemURI: environment.estimateLineItemURI,
};
