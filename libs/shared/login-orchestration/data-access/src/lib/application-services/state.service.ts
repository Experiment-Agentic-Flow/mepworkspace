import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customer$: Observable<any>;
  abstract applicationSettings$: Observable<any>;
  abstract license$: Observable<any>;
}
