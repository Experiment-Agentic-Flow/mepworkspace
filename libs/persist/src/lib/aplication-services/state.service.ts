import { Observable } from 'rxjs';
import { LuckinsCustomer } from '@hcworkspace/luckinsmodule';

export abstract class StateService {
  abstract createCustomer(name: string): Observable<LuckinsCustomer>;
}
