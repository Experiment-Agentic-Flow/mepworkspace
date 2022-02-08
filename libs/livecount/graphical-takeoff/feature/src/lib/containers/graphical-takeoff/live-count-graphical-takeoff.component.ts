import { Component, OnDestroy, OnInit } from '@angular/core';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup, DrawingCompareConfig } from '@hcworkspace/shared/annotations/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './live-count-graphical-takeoff.component.html',
  styleUrls: ['./live-count-graphical-takeoff.component.scss'],
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {
  readonly unsubscribe = new Subject();
  annotationGroups: AnnotationGroup[];
  drawingCompareConfig: DrawingCompareConfig;
  isDrawingCompareMode = false;

  constructor(
    private stateService: StateService,
    private navigationFacade: NavigationFacade,
    private annotationsFacade: AnnotationsFacade
  ) {}

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK; annotationGroup: AnnotationGroup }) {
    switch (e.name) {
      case CANVAS_CALLBACK.endRunCallBack: {
        this.saveAnnotationGroup(e.annotationGroup);
        break;
      }
    }
  }

  updateAnnotationGroup({ annotationGroup }) {
    this.saveAnnotationGroup(annotationGroup);
  }

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  onActivateDrawingCompareMode(config: DrawingCompareConfig): void {
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = config;
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(): void {
    this.isDrawingCompareMode = false;
    this.drawingCompareConfig = undefined;
    this.navigationFacade.setIsSidebarShown(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
