import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';

export abstract class QuantityTakeoffApi {
  objects3DToHighlight$: Observable<Objects3DIdentifier>;
  abstract readonly isGridViewUpdated$: Observable<boolean>;
  abstract readonly selectedView$: Observable<View>;

  abstract setIsGridUpdated(isUpdated: boolean): void;
  abstract loadSelectedViewGridConfig(): Promise<any>;
}
