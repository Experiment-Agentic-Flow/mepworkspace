import { Observable } from 'rxjs';

export abstract class LayersStateService {
  abstract accessToken$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract estimateId$: Observable<string>;
}
