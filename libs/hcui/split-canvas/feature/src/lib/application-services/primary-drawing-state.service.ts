import { Observable } from 'rxjs';

export abstract class PrimaryDrawingButtonStateService {
  abstract isPrimaryDrawingWindowDetachable$: Observable<boolean>;
  abstract activeDrawingId$: Observable<string>;
}
