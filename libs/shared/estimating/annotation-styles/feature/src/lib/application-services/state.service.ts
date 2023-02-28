import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isIndustrySelectionEnabled$: Observable<boolean>;
}
