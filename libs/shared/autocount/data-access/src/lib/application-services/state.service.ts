import { Observable } from 'rxjs';

export abstract class StateService {
  abstract activeDrawingUrl$: Observable<boolean>;
}
