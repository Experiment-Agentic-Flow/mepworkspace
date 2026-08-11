import { Component, DestroyRef, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Observable, Subject, combineLatest, take } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@jsverse/transloco';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AllEstimatesComponent implements OnInit, CanComponentDeactivate {
  isAuthenticated$: Observable<boolean>;
  private isOnManageEstimate = false;
  private isSelectedEstimateProjectDeleted = false;
  private navigateAway: Subject<boolean> = new Subject<boolean>();
  private projectUnavailableDialog: {
    afterClosed$: Observable<boolean>;
  };

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private projectsApi: ProjectsApi,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
    private destroyRef: DestroyRef,
    private authenticateApi: AuthenticateApi
  ) {
    this.isAuthenticated$ = this.authenticateApi.isAuthenticated$;
  }

  ngOnInit(): void {
    this.estimatesFacade.clearSelectedEstimate();
    this.projectsApi.resetSelectedProject();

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
    if (this.isOnManageEstimate || this.estimatesFacade.isOnCopyEstimateWithTakeoff()) {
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
