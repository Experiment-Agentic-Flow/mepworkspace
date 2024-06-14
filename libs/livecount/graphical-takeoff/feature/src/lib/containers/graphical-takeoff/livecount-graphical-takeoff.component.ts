import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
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
  drawingCompareConfig: DrawingCompareConfig;
  isDrawingCompareMode = false;
  isInRealignMode = false;
  isSpinnerVisible: boolean;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private navigationFacade: NavigationFacade,
    private snackbarService: DrawingCanvasSnackbarService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.graphicalTakeoffApi.nextTakeoff$.pipe(takeUntil(this.unsubscribe)).subscribe((nextTakeoff) => {
      if (nextTakeoff) {
        if (nextTakeoff.isLinkToEstimatingStep) {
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

  onActivateDrawingCompareMode(event: {config: DrawingCompareConfig, realignMode: boolean}): void {
    this.onToggleSpinner(true);
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = event.config;
    this.navigationFacade.setIsSidebarShown(false);
    if (event.realignMode) {
      this.isInRealignMode = true;
    }
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.isDrawingCompareMode = false;
    this.isInRealignMode = false;
    this.drawingCompareConfig = undefined;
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

  onCancelCurrentTakeoff() {
    this.canvasManager.cancelRun(false);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
