import { environment } from '../../environments/environment';
import { GainsightConfig } from '@hcworkspace/shared/gainsight/data-access';

export const gainsightConfig: GainsightConfig = {
  productKey: environment.aptrinsicKey,
  // Bot IDs
  ID_KnowledgeBot: null, // not currently being used, resolves to default knowledge bot
};
