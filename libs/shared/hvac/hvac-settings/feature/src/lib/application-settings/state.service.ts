import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class StateService {
    abstract defaultMeasurementUnit$: Observable<MeasurementSystem>;
    abstract userSettings$: Observable<any>;

  }
