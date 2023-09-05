import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureDevAutomaticFittingsPreview$: Observable<boolean>;
  abstract measureReadOnly$:Observable<boolean>;
}
