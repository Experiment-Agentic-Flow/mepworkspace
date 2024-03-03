import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsGridConfig } from './configuration/jobs-grid-config';

@Component({
  selector: 'mep-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss'],
})
export class JobsComponent {
  projectId: string;
  selectedEstimate: Estimate;
  isCopyJobPopUpVisible = false;
  isCreateJobPopUpVisible = false;

  gridOptions: MEPGridOptions;
  allEstimates: Estimate[] = [];
  hideCreateEstimateButton = true;
  hideCopyEstimateButton = true;

  constructor(private jobsGridConfig: JobsGridConfig, private stateService: StateService) {
    this.gridOptions = this.jobsGridConfig.options;

    this.stateService.allEstimates$
      .pipe(
        takeUntilDestroyed(),
        withLatestFrom(
          stateService.selectedProjectId$,
          stateService.hasProjectsFeatureOnLC$,
          stateService.featureFlagData$,
          stateService.featureCreateJobs$
        )
      )
      .subscribe(([estimates, selectedProjectId, hasProjectsFeatureOnLC, ffData, isCreateJobsFeatureEnabled]) => {
        this.projectId = selectedProjectId;

        this.allEstimates = estimates;

        if (hasProjectsFeatureOnLC) {
          if (this.projectId === NO_PROJECT) {
            this.allEstimates = estimates.filter((e: Estimate) => !e.projectId);
          } else {
            this.allEstimates = estimates.filter((e: Estimate) => e.projectId === this.projectId);
          }
        }

        this.hideCreateEstimateButton = !isCreateJobsFeatureEnabled;
        this.hideCopyEstimateButton = !ffData.LC_DebugTools;
      });
  }

  onCreateEstimate() {
    this.isCreateJobPopUpVisible = true;
  }

  onCloseCreateJobPopup() {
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
}
