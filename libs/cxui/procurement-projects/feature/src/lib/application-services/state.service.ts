import { Observable } from 'rxjs';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class StateService {
  abstract license$: Observable<any>;
  abstract userId$: Observable<string>;
  abstract myDistributors$: Observable<MyDistributor[]>;
  abstract loadMyDistributors();
}
