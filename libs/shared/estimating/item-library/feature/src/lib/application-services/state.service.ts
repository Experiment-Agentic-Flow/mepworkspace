import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureMigrateLegacyItems$: Observable<boolean>;
  abstract featureTopazUserPricing$: Observable<boolean>;
  abstract isUkLicenseFlag$: Observable<boolean>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
