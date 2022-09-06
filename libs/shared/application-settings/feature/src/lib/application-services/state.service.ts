import { Observable } from 'rxjs';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;

  abstract customerId$: Observable<string>;
  abstract productSku$: Observable<string>;
  abstract appUserRoutePath$: Observable<string>;
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;
}
