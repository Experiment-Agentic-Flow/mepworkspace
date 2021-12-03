import { environment } from '../../environments/environment';
import { GainsightConfig } from '@hcworkspace/shared/gainsight/data-access';

export const gainsightConfig: GainsightConfig = {
  productKey: environment.aptrinsicKey,
  ID_KnowledgeBot: '',
};
