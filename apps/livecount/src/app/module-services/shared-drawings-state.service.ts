import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {

  constructor() {
    super();
  }

  updateEstimateItemsScale(_drawingId: string, _scaleMultiplierRatio: number) {
    // updateEstimateItemsScale is not implemented in LiveCount;
    // Accubid/CM will be notified of changes as a result of annotations being saved
  }
}
