import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureMigrateLegacyItems$: Observable<boolean>;
  abstract featureTopazUserPricing$: Observable<boolean>;
  abstract isUkLicenseFlag$: Observable<boolean>;
}
