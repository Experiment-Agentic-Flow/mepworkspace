import { Component, DestroyRef, inject, Injector, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { cloneDeep } from 'lodash';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';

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
export class JobsComponent implements OnInit, CanComponentDeactivate {
  private readonly destroy: DestroyRef = inject(DestroyRef);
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
  isOnManageEstimate = false;

  constructor(private jobsPageConfig: JobsPageConfig, private stateService: StateService, public estimatesApi: EstimatesApi, private hcuiEstimatesApi:HcuiEstimatesApi, private estimatesFacade: HcuiEstimatesFacade) {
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

  ngOnInit(): void {
    // this.estimatesFacade.isOnManageEstimate$.pipe(filter((isOnManageEstimate) => !!isOnManageEstimate)).subscribe((isOnManageEstimate) => {
    //   this.isOnManageEstimate = isOnManageEstimate;
    // });

    combineLatest([this.estimatesApi.selectedEstimate$, this.hcuiEstimatesApi.isOnManageEstimate$])
      .pipe(
        filter(([selectedEstimate, isOnManageEstimate]) => !!selectedEstimate && isOnManageEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate, isOnManageEstimate]) => {
        const selectedEstimate = cloneDeep(estimate);
        this.selectedEstimate = selectedEstimate;
      });
  }

  onCreateEstimate() {
    this.isNewJob = true;
    this.isCreateJobPopUpVisible = true;
  }

  onCloseCreateJobPopup() {
    this.isNewJob = false;
    this.isCreateJobPopUpVisible = false;
    this.estimatesApi.clearSelectedEstimate();
    this.hcuiEstimatesApi.setIsOnManageEstimate(false);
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
    this.hcuiEstimatesApi.setIsOnManageEstimate(true);
    this.stateService.selectEstimate(estimate.id);
  }

  canDeactivate(): boolean | Observable<boolean> {
    return !this.isOnManageEstimate;
  }

  
}
