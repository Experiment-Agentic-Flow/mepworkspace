import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userSettings$: Observable<any>;

  abstract saveUserSettings(any);
  abstract clearSelectedAnnotationGroup();
}
