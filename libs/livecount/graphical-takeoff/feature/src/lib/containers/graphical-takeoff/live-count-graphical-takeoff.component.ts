import { Component, OnDestroy, OnInit } from '@angular/core';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { GraphicalTakeoffFacade } from '@hcworkspace/livecount/graphical-takeoff/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ActionType, Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Subject } from 'rxjs';
import { takeUntil, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-lc-graphical-takeoff',
  templateUrl: './live-count-graphical-takeoff.component.html',
  styleUrls: ['./live-count-graphical-takeoff.component.scss']
})
export class LiveCountGraphicalTakeoffComponent implements OnInit, OnDestroy {

  readonly unsubscribe = new Subject();
  annotationGroups: AnnotationGroup[];

  constructor(private stateService: StateService,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade) {
   }

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK, annotationGroup }) {
    switch (e.name) {
      case CANVAS_CALLBACK.endRunCallBack:
        console.log("Saving fake linked annotations: ");
        console.log(e.annotationGroup);
        this.saveLinkedAnnotationObjects(e.annotationGroup);
        break;
      // TODO: Implement cancelRun in LiveCount graphical takeoff  
      // case CANVAS_CALLBACK.cancelRunCallBack:
      //   this.cancelRun();
      //   break;
    }
  }

  updateAnnotationGroup({ annotationGroup, quantity }) {
    // This updateAnnotationGroup is emitted up with new quantity for LINKED annotations
    // For now this is just saving the annotations and not doing anything to link them
    //this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
    this.graphicalTakeoffFacade.saveAnnotations(annotationGroup);
  }

  saveLinkedAnnotationObjects(annotationGroup: AnnotationGroup) {
    annotationGroup.estimateLineItemId = annotationGroup.annotations[0]?.takeoffId;
    this.graphicalTakeoffFacade.saveAnnotations(annotationGroup);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}
