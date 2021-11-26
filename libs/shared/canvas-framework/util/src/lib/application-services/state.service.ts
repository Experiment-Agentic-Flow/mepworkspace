import { PerformanceSettings } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract performanceSettings$: Observable<PerformanceSettings>;
}
