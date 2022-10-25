import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
}
