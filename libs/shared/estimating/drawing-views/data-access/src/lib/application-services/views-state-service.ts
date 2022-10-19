import { Observable } from 'rxjs';

export abstract class ViewsStateService {
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract customerId$: Observable<string>;
}
