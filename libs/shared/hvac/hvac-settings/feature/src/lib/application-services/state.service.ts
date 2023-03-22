import { Region } from '@hcworkspace/shared/application-settings/model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class StateService {
    abstract userSettings$: Observable<any>;
    abstract region$: Observable<Region>;
  }
