import { Component, DestroyRef, Injector, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { filter, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AllJobsPageConfig } from './configuration/all-jobs-page-config';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { ProjectJobsPageConfig } from './configuration/project-jobs-page-config';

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
  private isSelectedEstimateProjectDeleted = false;
  private projectUnavailableDialog: {
    afterClosed$: Observable<boolean>;
  };
  private navigateAway: Subject<boolean> = new Subject<boolean>();
  projectId: string;
  selectedEstimate: Estimate;
  isCopyJobPopUpVisible = false;
  isCreateJobPopUpVisible = false;
  showAllJobs = false;

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCopyEstimateButton = true;
  hideEditEstimateButton: boolean;
  isNewJob: boolean = false;
  isOnManageEstimate = false;

  isOnEditJob$ = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$: Observable<boolean>;

  constructor(
    private jobsPageConfig: JobsPageConfig,
    private stateService: StateService,
    private estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi,
    private projectsApi: ProjectsApi,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService
  ) {
    this.gridOptions = this.jobsPageConfig.gridOptions;
    this.showAllJobs = this.jobsPageConfig.showAllJobs;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';
    this.hideEditEstimateButton = this.jobsPageConfig.showAllJobs;
  }

  ngOnInit(): void {
    this.stateService.featureFlagData$.pipe(takeUntilDestroyed(this.destroy)).subscribe((featureFlagData) => {
      if (featureFlagData.LC_AllJobsPage) {
        this.jobsPageConfig.resetSelectedData();
      }
    });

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
    if (this.jobsPageConfig.refreshEstimatesInfo) {
      this.estimatesApi.loadAllEstimatesInfo(null);
    }

    this.isOnEditJob$.subscribe((isOnEdit) => (this.isOnManageEstimate = isOnEdit));

    combineLatest([this.estimatesApi.selectedEstimate$, this.isOnEditJob$])
      .pipe(
        filter(([selectedEstimate, isEditJobClicked]) => !!selectedEstimate && isEditJobClicked),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate, _]) => {
        this.selectedEstimate = { ...estimate };
        this.isCreateJobPopUpVisible = true;
      });

    combineLatest([this.projectsApi.deletedProjectsIds$, this.estimatesApi.selectedEstimateProjectId$])
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe(([deletedProjectsIds, selectedEstimateProjectId]) => {
        if (deletedProjectsIds.includes(selectedEstimateProjectId) && !this.isOnManageEstimate) {
          this.isSelectedEstimateProjectDeleted = true;
        }
      });
  }

  get isDataLoaded(): boolean {
    return this.estimatesApi.loaded();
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
    if (this.isOnManageEstimate) {
      return false;
    }
    if (!this.isSelectedEstimateProjectDeleted) {
      return true;
    }
    if (this.isSelectedEstimateProjectDeleted) {
      return this.showProjectUnavailableDialog().pipe(take(1));
    }
  }

  private showProjectUnavailableDialog(): Observable<boolean> {
    if (!this.projectUnavailableDialog) {
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate('mepEstimates.projectUnavailable.title'),
        message: this.translocoService.translate('mepEstimates.projectUnavailable.message'),
        primaryButtonText: this.translocoService.translate('mepEstimates.projectUnavailable.okButtonMessage'),
        dialogWidth: '475px',
        useInnerHTML: true,
      });
      this.projectUnavailableDialog = this.mepDialog.customDialog(dialogOptions);
    }

    this.projectUnavailableDialog.afterClosed$.subscribe(() => {
      this.projectUnavailableDialog = null;
      this.isSelectedEstimateProjectDeleted = false;
      this.navigateAway.next(true);
      this.navigateAway.complete();
    });
    return this.navigateAway.asObservable();
  }
}
