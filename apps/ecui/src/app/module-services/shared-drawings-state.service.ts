import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  constructor(
  ) {
    super();
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    // this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
   }
}
