import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { takeUntil } from 'rxjs/operators';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './live-count-graphical-takeoff.component.html',
  styleUrls: ['./live-count-graphical-takeoff.component.scss'],
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {
  readonly unsubscribe = new Subject<void>();
  drawingCompareConfig: DrawingCompareConfig;
  isDrawingCompareMode = false;
  isSpinnerVisible: boolean;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private stateService: StateService,
    private navigationFacade: NavigationFacade,
    private annotationsFacade: AnnotationsFacade,
    private toastService: ToastService,
    private snackbarService: DrawingCanvasSnackbarService,
  ) {}

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();

    this.activeCanvasService.nextTakeoff$.pipe(takeUntil(this.unsubscribe)).subscribe((nextTakeoff) => {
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

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.cancelRunCallBack: {
        this.annotationsFacade.cancelRun();
        break;
      }
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.saveAnnotationGroup(e.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack: {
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

  onActivateDrawingCompareMode(config: DrawingCompareConfig): void {
    this.onToggleSpinner(true);
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = config;
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(event: { success?: boolean; message: string }): void {
    this.isDrawingCompareMode = false;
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
    this.stateService.cancelCurrentTakeoff();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
