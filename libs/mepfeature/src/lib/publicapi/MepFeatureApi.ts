import { Observable } from 'rxjs';

export abstract class MepFeatureApi {
  abstract sessionAcquired$: Observable<boolean>;
  abstract region$: Observable<string>;
}
