import { Observable } from 'rxjs';

export abstract class StateService {
  isSplitPriceLaborEnabled$: Observable<boolean>;
}
