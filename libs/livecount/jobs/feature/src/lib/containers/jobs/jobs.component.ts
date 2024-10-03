import { Component, DestroyRef, Injector, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { ProjectJobsPageConfig } from './configuration/project-jobs-page-config';
import { AllJobsPageConfig } from './configuration/all-jobs-page-config';
@Component({
  selector: 'mep-jobs',
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss'],
  providers: [
    AllJobsPageConfig,
    ProjectJobsPageConfig,
    {
      provide: JobsPageConfig,
      useFactory: JobsPageConfigFactory,
      deps: [ActivatedRoute, Injector],
    },
  ],
})
export class JobsComponent implements OnInit {
  projectId: string;
  selectedEstimate: Estimate;
  isCopyJobPopUpVisible = false;
  isCreateJobPopUpVisible = false;
  showAllJobs = false;

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCopyEstimateButton = true;
  isDataLoaded: boolean = false;
  private readonly destroy: DestroyRef = inject(DestroyRef);

  constructor(private jobsPageConfig: JobsPageConfig, private stateService: StateService) {
    this.gridOptions = this.jobsPageConfig.gridOptions;
    this.showAllJobs = this.jobsPageConfig.showAllJobs;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';
  }
  ngOnInit(): void {
    this.stateService.allEstimates$
      .pipe(
        takeUntilDestroyed(this.destroy),
        withLatestFrom(
          this.stateService.selectedProjectId$,
          this.stateService.hasProjectsFeatureOnLC$,
          this.stateService.featureFlagData$
        )
      )
      .subscribe(([estimates, selectedProjectId, hasProjectsFeatureOnLC, ffData]) => {
        this.projectId = selectedProjectId;
        this.allEstimates = this.jobsPageConfig.configurePage(hasProjectsFeatureOnLC, this.projectId, estimates);
        this.isDataLoaded = true;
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
