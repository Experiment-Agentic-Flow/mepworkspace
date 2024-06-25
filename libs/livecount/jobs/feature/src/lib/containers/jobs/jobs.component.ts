import { Component, Inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { GridConfig } from './configuration/grid-config';
import { ActivatedRoute } from '@angular/router';
import { GRID_CONFIG_TOKEN, gridConfigFactory } from './configuration/grid-config-token';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'mep-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss'],
  providers: [
    {
      provide: GRID_CONFIG_TOKEN,
      useFactory: gridConfigFactory,
      deps: [ActivatedRoute]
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

  constructor(
    @Inject(GRID_CONFIG_TOKEN) private gridConfig: GridConfig,
    private stateService: StateService,
    private activatedRoute: ActivatedRoute
  ) {
    this.gridOptions = this.gridConfig.options;
    this.showAllJobs = activatedRoute.snapshot.data['showAllJobs'];

    combineLatest([this.stateService.allEstimates$])
      .pipe(
        takeUntilDestroyed(),
        withLatestFrom(
          stateService.selectedProjectId$,
          stateService.hasProjectsFeatureOnLC$,
          stateService.featureFlagData$
        )
      )
      .subscribe(([[estimates], selectedProjectId, hasProjectsFeatureOnLC, ffData]) => {
        this.projectId = this.showAllJobs ? null : selectedProjectId; //TODO: remove this line and reset the selected project id when switching between all jobs and project jobs.

        this.allEstimates = estimates;

        if (hasProjectsFeatureOnLC && this.projectId) {
          if (this.projectId === NO_PROJECT) {
            this.allEstimates = estimates.filter((e: EstimateInfo) => !e.projectId);
          } else {
            this.allEstimates = estimates.filter((e: EstimateInfo) => e.projectId === this.projectId);
          }
        }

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
