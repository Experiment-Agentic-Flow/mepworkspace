import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUKLicense$: Observable<boolean>;
}
