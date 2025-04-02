import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableTrimbleConnectProjects$ = of(true);
  documentManagerRouteLink = '/attachments';

  constructor(
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
  ) {
    super();
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.takeoffOrchestratorFacade.updateScale(drawingId, scaleMultiplierRatio);
  }
}
