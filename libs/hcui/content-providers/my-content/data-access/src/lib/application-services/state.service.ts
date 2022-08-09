import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  selectedEstimate$: Observable<Estimate>;
}
