import { Component, DestroyRef, Injector, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Observable, combineLatest } from 'rxjs';
import { filter, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AllJobsPageConfig } from './configuration/all-jobs-page-config';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { ProjectJobsPageConfig } from './configuration/project-jobs-page-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';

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
  standalone: false,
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
  hideCopyEstimateWithTakeoffButton = true;

  isOnEditJob = this.livecountJobsFacade.isOnEditJob;
  isSpinnerVisible$: Observable<boolean>;
  private readonly estimateLastOpenedService = inject(EstimateLastOpenedService);

  constructor(
    private jobsPageConfig: JobsPageConfig,
    private livecountJobsFacade: LivecountJobsFacade,
    private stateService: StateService,
    private estimatesApi: EstimatesApi,
    private projectsApi: ProjectsApi,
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
        const estimatesInfo = this.jobsPageConfig.configurePage(hasProjectsFeatureOnLC, this.projectId, estimates);
        
        this.allEstimates = this.estimateLastOpenedService.enrichEstimatesWithLastOpenedDates(estimatesInfo);
        if (hasProjectsFeatureOnLC) {
          this.projectId = selectedProjectId;
        } else {
          this.projectsApi.resetSelectedProject();
        }
        this.hideCopyEstimateButton = !ffData.LC_DebugTools;
      });
    if (this.jobsPageConfig.refreshEstimatesInfo) {
      this.estimatesApi.loadAllEstimatesInfo(null);
    }

    combineLatest([this.estimatesApi.selectedEstimate$, this.livecountJobsFacade.isOnEditJob$])
      .pipe(
        filter(([selectedEstimate, isEditJobClicked]) => !!selectedEstimate && isEditJobClicked),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate, _]) => {
        this.selectedEstimate = { ...estimate };
        this.isCreateJobPopUpVisible = true;
      });
  }

  get isDataLoaded(): boolean {
    return this.estimatesApi.loaded();
  }

  onCreateEstimate() {
    this.livecountJobsFacade.setIsOnEditJob(false);
    this.isCreateJobPopUpVisible = true;
  }

  onCloseCreateJobPopup() {
    this.isCreateJobPopUpVisible = false;
    this.estimatesApi.clearSelectedEstimate();
    this.livecountJobsFacade.setIsOnEditJob(false);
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
    this.estimateLastOpenedService.updateEstimateLastOpened(estimate.id);
  }

  onEditEstimate(estimate: Estimate) {
    this.stateService.selectEstimate(estimate.id);
    this.livecountJobsFacade.setIsOnEditJob(true);
  }

  canDeactivate(): boolean | Observable<boolean> {
    return !this.isOnEditJob();
  }
}
