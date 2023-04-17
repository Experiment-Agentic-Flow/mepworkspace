import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffOrchestratorDataAccessStateService extends TakeoffOrchestratorDataAccessStateServiceInterface {
  featureDevRefactorTakeoff$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();

    this.featureDevRefactorTakeoff$ = this.licenseFacade.featureDevRefactorTakeoff$;
  }
}
