import { Component, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
@Component({
  selector: 'mep-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss'],
  providers: [
    {
      provide: JobsPageConfig,
      useFactory: JobsPageConfigFactory,
      deps: [ActivatedRoute, Injector],
    },
  ],
})
export class JobsComponent {
  projectId: string;
  selectedEstimate: Estimate;
  isCopyJobPopUpVisible = false;
  isCreateJobPopUpVisible = false;
  showAllJobs = false;

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCopyEstimateButton = true;
  hideEditEstimateButton = false;
  isNewJob: boolean;

  constructor(private jobsPageConfig: JobsPageConfig, private stateService: StateService) {
    this.gridOptions = this.jobsPageConfig.gridOptions;
    this.showAllJobs = this.jobsPageConfig.showAllJobs;

    this.stateService.allEstimates$
      .pipe(
        takeUntilDestroyed(),
        withLatestFrom(
          stateService.selectedProjectId$,
          stateService.hasProjectsFeatureOnLC$,
          stateService.featureFlagData$
        )
      )
      .subscribe(([estimates, selectedProjectId, hasProjectsFeatureOnLC, ffData]) => {
        this.projectId = selectedProjectId;
        this.allEstimates = estimates;

        //TODO: remove showAllJobs condition and use configurePage from jobsPageConfig HON-27206
        if (hasProjectsFeatureOnLC && !this.showAllJobs) {
          if (this.projectId === NO_PROJECT) {
            this.allEstimates = estimates.filter((e: EstimateInfo) => !e.projectId);
          } else {
            this.allEstimates = estimates.filter((e: EstimateInfo) => e.projectId === this.projectId);
          }
        }

        this.hideCopyEstimateButton = !ffData.LC_DebugTools;
        this.hideEditEstimateButton = !ffData.LC_3dQuantityTakeoff;
      });
  }

  onCreateEstimate() {
    this.isNewJob = true;
    this.isCreateJobPopUpVisible = true;
  }

  onCloseCreateJobPopup() {
    this.isNewJob = false;
    this.isCreateJobPopUpVisible = false;
  }

  onCopyEstimate(estimate: Estimate) {
    this.selectedEstimate = estimate;
    this.isCopyJobPopUpVisible = true;
  }

  onCloseCopyJobPopup(e) {
    this.isCopyJobPopUpVisible = false;
    if (e) {
      this.stateService.loadAllEstimates();
    }
  }

  onRowDblClick(estimate: Estimate) {
    this.stateService.selectEstimate(estimate.id);
  }

  onEditEstimate(estimate: Estimate) {
    this.isCreateJobPopUpVisible = true;
    this.selectedEstimate = estimate;
  }
}
