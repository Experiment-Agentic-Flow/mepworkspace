import { Component, DestroyRef, inject, Injector, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { JobsPageConfig } from './configuration/jobs-page-config';
import { ActivatedRoute } from '@angular/router';
import { JobsPageConfigFactory } from './configuration/jobs-page-config-factory';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { cloneDeep } from 'lodash';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
// import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
// import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
// import { TranslocoService } from '@ngneat/transloco';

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
  isNewJob: boolean = false;
  isOnManageEstimate = false;
  isEditJobOn$ = new BehaviorSubject<boolean>(false);
  private unsubscribe$ = new Subject<void>();

  constructor(
    private jobsPageConfig: JobsPageConfig,
    private stateService: StateService,
    public estimatesApi: EstimatesApi,
    // public estimatesFacade: EstimatesFacade,
    // private toastService: MepToastService,
    // private translocoService: TranslocoService,
  ) {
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
    combineLatest([this.estimatesApi.selectedEstimate$,this.isEditJobOn$])
      .pipe(
        filter(([selectedEstimate,isEditJobClicked]) => !!selectedEstimate && isEditJobClicked),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([estimate]) => {
        const selectedEstimate = cloneDeep(estimate);
        this.selectedEstimate = selectedEstimate;
        this.isCreateJobPopUpVisible = true;
      });

    this.isEditJobOn$.subscribe((isEditJobClicked) => {
        this.isOnManageEstimate = isEditJobClicked;
    })

  //   this.estimatesFacade.isActionResultSuccessfull$.pipe(takeUntil(this.unsubscribe$),
  //   filter((edited) => edited !== undefined)
  //   )
  //  .subscribe((edited) => {
  //   edited ? this.toastService.success(
  //       this.translocoService.translate('mepEstimates.estimates.editEstimateStatus')
  //     )
  //   : this.toastService.error(
  //       this.translocoService.translate('mepEstimates.estimates.saveEstimateError')
  //     );
  // });
  }

  onCreateEstimate() {
    this.isNewJob = true;
    this.isCreateJobPopUpVisible = true;
  }

  onCloseCreateJobPopup() {
    this.isNewJob = false;
    this.isCreateJobPopUpVisible = false;
    this.estimatesApi.clearSelectedEstimate();
    this.isEditJobOn$.next(false);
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
    this.isEditJobOn$.next(true);
  }

  canDeactivate(): boolean | Observable<boolean> {
    return !this.isOnManageEstimate;
  }
}
