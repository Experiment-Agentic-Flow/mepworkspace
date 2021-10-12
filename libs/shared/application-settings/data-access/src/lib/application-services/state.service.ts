import { Observable } from 'rxjs';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
export abstract class AppSettingsStateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;
}
