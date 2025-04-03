import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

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
    private toastService: ToastService,
    private drawingsApi: DrawingsApi,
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

    this.drawingsApi.scaleChangeRequested$
      .pipe(
        filter((scaleChange) => !!scaleChange),
        takeUntil(this.unsubscribe)
      )
      .subscribe(({ changeScaleRequest: { scale, drawing, scaleMultiplier } }) => {
        this.drawingsApi.setScaleOnDrawing(scale, drawing, scaleMultiplier);
      });
  }

  ngOnInit(): void {
    this.graphicalTakeoffApi.takeoffInProgress$.pipe(takeUntil(this.unsubscribe)).subscribe((takeoffInProgress) => {
      if (takeoffInProgress) {
        if (takeoffInProgress.isLinkToEstimatingStep) {
          this.snackbarService.toggleLinkToEstimating(true);
        } else {
          this.snackbarService.toggleLinkExistingTakeoff(true);
        }
      } else {
        this.snackbarService.toggleLinkExistingTakeoff(false);
        this.snackbarService.toggleLinkToEstimating(false);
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
