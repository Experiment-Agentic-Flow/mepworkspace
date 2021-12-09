import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService as HcuiStateService} from '@hcworkspace/hcui/projects/feature';
import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends HcuiStateService {
  license$: Observable<any>;
  estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  hasEstimatesWithoutAProject$: Observable<boolean>;
  userId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    super();

    this.estimatesForProjectStatus$ = this.hcuiEstimatesFacade.estimatesForProjectStatus$;
    this.hasEstimatesWithoutAProject$ = this.hcuiEstimatesFacade.hasEstimatesWithoutAProject$;
    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
  }

  deleteAllEstimatesForProject(projectId: string) {
    this.hcuiEstimatesFacade.deleteAllEstimatesForProject(projectId);
  }

  clearSelectedEstimate() {
    this.hcuiEstimatesFacade.clearSelectedEstimate();
  }
}
