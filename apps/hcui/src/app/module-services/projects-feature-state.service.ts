import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/projects/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends StateService {
 
  accountId$: Observable<string>;
  estimatesStatus$: Observable<any>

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

    this.estimatesStatus$ = this.estimateFacade.estimatesStatus$

   
  }
  
  deleteAllEstimatesForProject(projectId: string) {
    this.estimateFacade.deleteAllEstimatesForProject(projectId);
  }
}