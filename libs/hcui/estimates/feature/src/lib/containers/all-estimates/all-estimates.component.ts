import { Component, DestroyRef, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, combineLatest, take } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../flags';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
})
export class AllEstimatesComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  isAuthenticated$: Observable<boolean>;
  private isOnManageEstimate = false;
  private isSelectedEstimateProjectDeleted = false;
  private navigateAway$: Subject<boolean> = new Subject<boolean>();
  private projectUnavailableDialog: {
    afterClosed$: Observable<boolean>;
  };

  private userId: string;
  isNewSignalrFlow = false;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private projectsApi: ProjectsApi,
    private estimateStateService: StateService,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
    private destroyRef: DestroyRef,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.isAuthenticated$ = this.estimateStateService.isAuthenticated$;
  }

  ngOnInit(): void {
    this.estimatesFacade.clearSelectedEstimate();
    this.projectsApi.resetSelectedProject();

    combineLatest([
      this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.TruEst_DEV_CreateEstimateIssue),
      this.estimateStateService.userId$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([isNewSignalrFlow, userId]) => {
        this.userId = userId;
        this.isNewSignalrFlow = isNewSignalrFlow;

        if (!this.isNewSignalrFlow) {
          this.estimatesFacade.createEstimateHubConnection(userId);
        }
      });

    this.estimatesFacade.isOnManageEstimate$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isOnManageEstimate) => {
        this.isOnManageEstimate = isOnManageEstimate;
      });

    combineLatest([
      this.projectsApi.deletedProjectsIds$,
      this.estimatesFacade.selectedEstimateProjectId$,
      this.estimatesFacade.isOnManageEstimate$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([deletedProjectsIds, selectedEstimateProjectId, isOnManageEstimate]) => {
        if (deletedProjectsIds.includes(selectedEstimateProjectId) && !isOnManageEstimate) {
          this.isSelectedEstimateProjectDeleted = true;
        }
      });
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
      this.navigateAway$.next(true);
      this.navigateAway$.complete();
    });
    return this.navigateAway$.asObservable();
  }

  ngOnDestroy() {
    if (!this.isNewSignalrFlow) {
      this.estimatesFacade.disconnectCreateEstimateHub(this.userId);
    }
  }
}
