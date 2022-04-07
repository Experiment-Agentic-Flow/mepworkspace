import { environment } from '../../environments/environment';
import { GainsightConfig } from '@hcworkspace/shared/gainsight/data-access';

export const gainsightConfig: GainsightConfig = {
  apiUrl: 'https://web-sdk.aptrinsic.com/api',
  productKey: environment.aptrinsicKey,
  ID_KnowledgeBot: '',
};
