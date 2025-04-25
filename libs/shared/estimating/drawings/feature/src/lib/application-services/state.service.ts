import { Observable } from 'rxjs';

export abstract class StateService {
  abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
}
