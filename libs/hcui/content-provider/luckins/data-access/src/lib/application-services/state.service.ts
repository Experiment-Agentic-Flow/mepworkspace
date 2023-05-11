import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customerIdentifier$: Observable<string>;
}
