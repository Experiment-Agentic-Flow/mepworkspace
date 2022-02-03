import { Component, OnDestroy, OnInit } from '@angular/core';
import { CANVAS_CALLBACK } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import {AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Subject } from 'rxjs';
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
    private annotationsFacade: AnnotationsFacade) {
   }

  ngOnInit(): void {
    this.stateService.cancelCurrentTakeoff();
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK, annotationGroups: any}) {
    switch (e.name) {
      case CANVAS_CALLBACK.endRunCallBack:
        console.log("Saving fake linked annotations: ");
        console.log(e.annotationGroups[0]);
        this.saveLinkedAnnotationObjects(e.annotationGroups[0]);
        break;
      case CANVAS_CALLBACK.saveAnnotationGroupsCallBack:
        if (this.annotationGroups.length > 0) {
          this.annotationsFacade.saveAnnotationGroups(e.annotationGroups);
        }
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
    //this.graphicalTakeoffFacade.saveAnnotations(annotationGroup);
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  saveLinkedAnnotationObjects(annotationGroup: AnnotationGroup) {
    annotationGroup.estimateLineItemId = annotationGroup.annotations[0]?.takeoffId;
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}
