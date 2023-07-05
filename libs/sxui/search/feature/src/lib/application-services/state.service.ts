import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isSearchItemEnabled$: Observable<boolean>;
}
