import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService as HcuiStateService } from '@hcworkspace/hcui/projects/feature';
import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends HcuiStateService {
  license$: Observable<any>;
  estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  hasEstimatesWithoutAProject$: Observable<boolean>;
  userId$: Observable<string>;
  isProjectAddressVisible$: Observable<boolean>;
  featureDuplicateEstimate$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    super();

    this.estimatesForProjectStatus$ = this.hcuiEstimatesFacade.estimatesForProjectStatus$;
    this.hasEstimatesWithoutAProject$ = this.hcuiEstimatesFacade.hasEstimatesWithoutAProject$;
    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.isProjectAddressVisible$ = of(environment.features.isProjectAddressVisible);
    this.featureDuplicateEstimate$ = this.licenseFacade.featureDuplicateEstimate$;
  }

  clearSelectedEstimate() {
    this.hcuiEstimatesFacade.clearSelectedEstimate();
  }

  duplicateEstimateHubConnection(userId: string) {
    this.hcuiEstimatesFacade.duplicateEstimateHubConnection(userId);
  }
  disconnectDuplicateEstimateHub(userId: string) {
    this.hcuiEstimatesFacade.disconnectDuplicateEstimateHub(userId);
  }
}
