import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/jobs/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class LivecountJobsFeatureStateService extends StateService {
  allEstimates$ = this.estimatesFacade.allEstimatesInfo$;
  hasProjectsFeatureOnLC$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  isSpinnerVisible$ = this.estimatesFacade.isSpinnerVisible$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  companySettings$ = this.applicationSettingsFacade.applicationSettings$;
  allUserProjects$ = this.projectsFacade.allUserProjects$;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private projectsFacade: ProjectsFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
  }

  createEstimate(estimate: Estimate) {
    this.estimatesFacade.createEstimate(estimate);
    this.projectsFacade.selectProject(estimate.projectId);
  }

  selectEstimate(estimateId: string) {
    this.estimatesFacade.loadAndSelectEstimate(estimateId);
  }
}
