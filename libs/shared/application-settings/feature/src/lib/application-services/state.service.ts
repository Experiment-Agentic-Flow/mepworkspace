import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
}
