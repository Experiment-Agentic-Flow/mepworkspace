import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Injectable } from '@angular/core';
import { BreadcrumbsStateService } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BreadcrumbsApiStateService extends BreadcrumbsStateService {
  selectedEstimate$: Observable<Estimate>;
  selectedProject$: Observable<ProjectResponse>;
  allUserProjects$: Observable<any>;

  isEstimatesLandingPageEnabled$: Observable<boolean>;

  constructor(private estimatesFacade: EstimatesFacade, private projectsFacade: ProjectsFacade, private licenseFacade: LicenseFacade) {
    super();

    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.allUserProjects$ = this.projectsFacade.allUserProjects$;

    this.isEstimatesLandingPageEnabled$ = this.licenseFacade.featureDevEstimatesLandingPage$;
  }
}
