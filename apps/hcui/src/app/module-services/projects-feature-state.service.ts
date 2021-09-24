import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/projects/feature';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends StateService {

  accountId$: Observable<string>;
  estimatesForProjectStatus$: Observable<ProjectStatus>;
  hasEstimatesWithoutAProject$: Observable<boolean>;

  constructor(    
    private licenseFacade: LicenseFacade,
    private estimateFacade: EstimatesFacade
  ) {
    super();
        
    this.accountId$ = this.licenseFacade.license$.pipe(
      map(license => {
        return license.accountId;
      })
    );

    this.estimatesForProjectStatus$ = this.estimateFacade.estimatesForProjectStatus$;
    this.hasEstimatesWithoutAProject$ = this.estimateFacade.hasEstimatesWithoutAProject$;
  }
  
  deleteAllEstimatesForProject(projectId: string) {
    this.estimateFacade.deleteAllEstimatesForProject(projectId);
  }

  clearSelectedEstimate() {
    this.estimateFacade.clearSelectedEstimate();
  }
}