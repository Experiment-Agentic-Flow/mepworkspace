import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureTerms$: Observable<boolean>;

  abstract logout();
}
