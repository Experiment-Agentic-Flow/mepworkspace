import { Observable } from 'rxjs';

export abstract class StateService {
  abstract estimateId$: Observable<string>;
}
