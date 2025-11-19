import { Observable } from 'rxjs';
import { UserProfile } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract userProfile$: Observable<UserProfile>;
  abstract isAuthenticated$: Observable<boolean>;
  abstract validAuthentication$: Observable<any>;
  abstract tradeServiceUrl: string;
}