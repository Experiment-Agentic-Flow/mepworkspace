import { UserProfile } from '@hcworkspace/admin-assist-portal/app';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userProfile$: Observable<UserProfile>;
  abstract getUserProfile();
}
