import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/projects/feature';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends StateService {
  isTrialUser$: Observable<boolean>;
  accountId$: Observable<string>;
  estimatesForProjectStatus$: Observable<ProjectStatus>;
  hasEstimatesWithoutAProject$: Observable<boolean>;
  userId$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private estimateFacade: EstimatesFacade
  ) {
    super();

    this.estimatesForProjectStatus$ = this.estimateFacade.estimatesForProjectStatus$;
    this.hasEstimatesWithoutAProject$ = this.estimateFacade.hasEstimatesWithoutAProject$;
    this.accountId$ = this.licenseFacade.license$.pipe(map(license => license.accountId));
    this.userId$ = this.licenseFacade.license$.pipe(map(license => license.uuid));
    this.isTrialUser$ = this.customerFacade.sku$.pipe(
      map(sku => {
        return ['SOF-TRIMMET-BR-TRIAL', 'SOF-TRUEST-TRIAL'].includes(sku);
      })
    );
  }
  
  deleteAllEstimatesForProject(projectId: string) {
    this.estimateFacade.deleteAllEstimatesForProject(projectId);
  }

  clearSelectedEstimate() {
    this.estimateFacade.clearSelectedEstimate();
  }
}