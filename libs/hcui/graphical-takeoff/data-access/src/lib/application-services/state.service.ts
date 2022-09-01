import { Observable } from "rxjs";

export abstract class StateService {
  abstract featureDevAutomaticFittings$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract enableDetachedWindows$ : Observable<boolean>;
  abstract notifyActiveAnnotationsUpdated();
}
