import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  constructor(
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
  ) {
    super();
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.takeoffOrchestratorFacade.updateScale(drawingId, scaleMultiplierRatio);
  }
}
