import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUkLicenseFlag$: Observable<boolean>;
  abstract isCHLicenseFlag$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
}
