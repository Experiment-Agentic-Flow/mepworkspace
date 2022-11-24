
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureBetaTesting$: Observable<boolean>;
}
