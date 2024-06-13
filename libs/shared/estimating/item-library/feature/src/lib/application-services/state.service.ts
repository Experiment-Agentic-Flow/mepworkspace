import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureMigrateLegacyItems$: Observable<boolean>;
  abstract featureTopazUserPricing$: Observable<boolean>;
  abstract contentProviders$: Observable<ContentProvider[]>;
}
