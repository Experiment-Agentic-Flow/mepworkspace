import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './livecount-graphical-takeoff.component.html',
  styleUrls: ['./livecount-graphical-takeoff.component.scss'],
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {
  readonly unsubscribe = new Subject<void>();
  isSpinnerVisible: boolean;

  readonly DrawingCompareContextType = DrawingCompareContextType;
  readonly drawingCompareMode = this.drawingCompareApi.activeContext;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private navigationFacade: NavigationFacade,
    private snackbarService: DrawingCanvasSnackbarService,
    private toastService: ToastService,
    private drawingCompareApi: DrawingCompareApi
  ) {}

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

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data?: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.saveAnnotationGroup(e.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack: {
        if (e.data.length > 0) {
          this.annotationsFacade.saveAnnotationGroupsByAction(e.data);
        }
        break;
      }
    }
  }

  onCanvasLineItemAnnotationsUpdated({ annotationGroup }) {
    this.saveAnnotationGroup(annotationGroup);
  }

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  onActivateDrawingCompareMode(): void {
    this.onToggleSpinner(true);
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.drawingCompareApi.setDrawingCompareAlignmentMode(DrawingCompareContextType.Setup)
    this.drawingCompareApi.setDrawingCompareConfig(null);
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
