import { Observable } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

export abstract class StateService {
  abstract selectedLineItem$: Observable<EstimateLineItem>;
}
