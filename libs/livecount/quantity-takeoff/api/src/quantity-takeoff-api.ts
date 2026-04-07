import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';

export abstract class QuantityTakeoffApi {
  objects3DIdentifiers$: Observable<Array<Objects3DIdentifier>>;
}
