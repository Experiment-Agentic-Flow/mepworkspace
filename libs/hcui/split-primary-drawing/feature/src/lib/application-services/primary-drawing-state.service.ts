import { Observable } from 'rxjs';

export abstract class PrimaryDrawingStateService {
  abstract isPrimaryDrawingDetachable$: Observable<boolean>;
  abstract activeDrawingId$: Observable<string>;
}
