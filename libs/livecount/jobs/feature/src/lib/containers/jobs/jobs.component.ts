import { Component, DestroyRef, Injector, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { ProjectJobsPageConfig } from './configuration/project-jobs-page-config';
import { AllJobsPageConfig } from './configuration/all-jobs-page-config';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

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
  isNewJob: boolean = false;
  isOnManageEstimate = false;

  isOnEditJob$ = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$: Observable<boolean>;

  constructor(
    private jobsPageConfig: JobsPageConfig,
    private stateService: StateService,
    public estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.gridOptions = this.jobsPageConfig.gridOptions;
    this.showAllJobs = this.jobsPageConfig.showAllJobs;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = this.stateService.isSpinnerVisible$;

    this.authenticateApi.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `${this.jobsPageConfig.storageKey}-${userId}`;
    });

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
        this.hideCopyEstimateButton = !ffData.LC_DebugTools;
      });

    combineLatest([this.estimatesApi.selectedEstimate$, this.isOnEditJob$])
      .pipe(
        filter(([selectedEstimate, isEditJobClicked]) => !!selectedEstimate && isEditJobClicked),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate, isEditJobClicked]) => {
        this.selectedEstimate = { ...estimate };
        this.isOnManageEstimate = isEditJobClicked;
        this.isCreateJobPopUpVisible = true;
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
    this.isOnEditJob$.next(false);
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
    this.stateService.selectEstimate(estimate.id);
    this.isOnEditJob$.next(true);
  }

  canDeactivate(): boolean | Observable<boolean> {
    return !this.isOnManageEstimate;
  }
}
