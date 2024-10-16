import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';

export abstract class QuantityTakeoffApi {
  objects3DToHighlight$: Observable<Objects3DIdentifier>;
  abstract loadColumnOptions(estimateId: string);
}
