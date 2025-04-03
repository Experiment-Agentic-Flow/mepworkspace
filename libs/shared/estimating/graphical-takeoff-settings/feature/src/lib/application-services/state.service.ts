import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableAddersElevationFeature$: Observable<boolean>;

}
