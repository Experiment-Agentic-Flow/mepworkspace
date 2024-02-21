import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/jobs/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

@Injectable({ providedIn: 'root' })
export class LivecountJobsFeatureStateService extends StateService {
  allEstimates$ = this.estimatesFacade.allEstimates$;
  hasProjectsFeatureOnLC$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  featureCreateJobs$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.LC_CreateJobs || environment.features.createJobs)
  );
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
    private applicationSettingsFacade: ApplicationSettingsFacade,
  ) {
    super();
  }

  createEstimate(estimate: Estimate) {
    this.estimatesFacade.createEstimate(estimate);
    this.projectsFacade.selectProject(estimate.projectId);
  }

  loadAllEstimates() {
    this.estimatesFacade.loadAll();
  }

  selectEstimate(estimateId) {
    this.estimatesFacade.selectEstimate(estimateId);
  }
}
