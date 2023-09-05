import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureDevAutomaticFittingsPreview$: Observable<boolean>;
  abstract measureReadOnly$:Observable<boolean>;
  abstract activeTakeoff$: Observable<ActiveTakeoff>;
  abstract selectedSize$: Observable<string>;
  abstract contentSize$: Observable<string>;
}
