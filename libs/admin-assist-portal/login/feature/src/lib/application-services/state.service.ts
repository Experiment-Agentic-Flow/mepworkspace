import { Observable } from 'rxjs';
import { UserProfile } from '../../../../../../../apps/admin-assist-portal/src/app/models/user-profile.model';

export abstract class StateService {
  abstract userProfile$: Observable<UserProfile>;
  abstract isAuthenticated$: Observable<boolean>;
  abstract tradeServiceLink: string;
}