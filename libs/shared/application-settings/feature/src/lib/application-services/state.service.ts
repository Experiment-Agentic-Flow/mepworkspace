import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class StateService {
  abstract customer$: Observable<Customer>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
}
