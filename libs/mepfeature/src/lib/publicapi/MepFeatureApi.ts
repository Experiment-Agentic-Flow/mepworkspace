import { Observable } from 'rxjs';

export abstract class MepFeatureApi {
  abstract sessionAcquired$: Observable<boolean>;
  region$: Observable<string>;
  abstract fetchFeatureFlags();
}
