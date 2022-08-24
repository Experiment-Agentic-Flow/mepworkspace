import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;
}
