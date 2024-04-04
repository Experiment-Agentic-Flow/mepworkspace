import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/jobs/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class LivecountJobsFeatureStateService extends StateService {
  allEstimates$ = this.estimatesFacade.allEstimatesInfo$;
  hasProjectsFeatureOnLC$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  featureFlagData$ = this.licenseFacade.featureFlagData$;
  isSpinnerVisible$ = this.estimatesFacade.isSpinnerVisible$;
  selectedProjectId$ = this.projectsFacade.selectedProjectId$;
  companySettings$ = this.applicationSettingsFacade.applicationSettings$;
  allUserProjects$ = this.projectsFacade.allUserProjects$;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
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

  loadAllEstimates() {
    this.estimatesFacade.loadAllEstimatesInfo(null); //TODO: check if need projects
  }

  selectEstimate(estimateId) {
    this.estimatesFacade.selectEstimate(estimateId);
  }
}
