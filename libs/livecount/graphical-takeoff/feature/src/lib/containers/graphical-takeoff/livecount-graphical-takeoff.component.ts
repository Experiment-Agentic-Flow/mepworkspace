import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './livecount-graphical-takeoff.component.html',
  styleUrls: ['./livecount-graphical-takeoff.component.scss'],
  standalone: false,
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {
  readonly unsubscribe = new Subject<void>();
  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;
  isSpinnerVisible: boolean;

  constructor(
    private annotationsApi: AnnotationsApi,
    private drawingCompareApi: DrawingCompareApi,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private navigationFacade: NavigationFacade,
    private snackbarService: DrawingCanvasSnackbarService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {
    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        this.annotationsApi.persistGroups(data);
      });

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.toastService.warning(this.translocoService.translate('cannotDeleteTakeoffToast'));
      });
  }

  ngOnInit(): void {
    this.graphicalTakeoffApi.takeoffInProgress$.pipe(takeUntil(this.unsubscribe)).subscribe((takeoffInProgress) => {
      if (takeoffInProgress) {
        if (takeoffInProgress.isLinkToEstimatingStep) {
          this.snackbarService.setLinkToEstimating(true);
        } else {
          this.snackbarService.setDrawNewAnnotationAndCommit(true);
        }
      } else {
        this.snackbarService.setDrawNewAnnotationAndCommit(false);
        this.snackbarService.setLinkToEstimating(false);
      }
    });
  }

  onActivateDrawingCompareMode(): void {
    this.onToggleSpinner(true);
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.navigationFacade.setIsSidebarShown(true);

    //If message is null then the user pressed cancel, so no error required
    if (event?.message) {
      event.success
        ? this.toastService.success(event.message, null, 5000)
        : this.toastService.error(event.message, null, 5000);
    }
    this.onToggleSpinner(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
