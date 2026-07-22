import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isAuthenticated$: Observable<boolean>;
  abstract validAuthentication$: Observable<any>;
  abstract tradeServiceUrl: string;
}
