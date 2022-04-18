import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isRecommendDistributorsEnabled$: Observable<boolean>;
}
