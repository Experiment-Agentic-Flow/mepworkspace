import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimate$: Observable<Estimate>;
}
