import { Component, OnDestroy, OnInit } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ActionType, AnnotationGroup, DrawingCompareConfig } from '@hcworkspace/shared/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './live-count-graphical-takeoff.component.html',
  styleUrls: ['./live-count-graphical-takeoff.component.scss'],
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {
  readonly unsubscribe = new Subject();
  drawingCompareConfig: DrawingCompareConfig;
  isDrawingCompareMode = false;
  isSpinnerVisible: boolean;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private stateService: StateService,
    private navigationFacade: NavigationFacade,
    private annotationsFacade: AnnotationsFacade,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.saveAnnotationGroup(e.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack: {
        if (e.data.length > 0) {
          this.annotationsFacade.saveAnnotationGroupsByAction(e.data);

          // if(e.data[0].actionType === ActionType.split) {
          //   this.annotationsFacade.splitSaveAnnotationGroups(e.data);
          // }
          // else if(e.data[0].actionType === ActionType.merge) {
          //   this.annotationsFacade.mergeSaveAnnotationGroups(e.data);
          // }
          // else {
          //   this.annotationsFacade.saveAnnotationGroups(e.data);
          // }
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

  onDeactivateDrawingCompareMode(successMessage: string): void {
    this.isDrawingCompareMode = false;
    this.drawingCompareConfig = undefined;
    this.navigationFacade.setIsSidebarShown(true);
    if (successMessage) {
      this.toastService.success(successMessage, null, 5000);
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
