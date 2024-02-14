import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffEstimateAssembliesStateService extends StateService {
  userId$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
  ) {
    super();

    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
  }
}
