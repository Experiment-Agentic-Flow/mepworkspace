import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currencySymbol$: Observable<string>;
  abstract accessToken$: Observable<string>;
}
