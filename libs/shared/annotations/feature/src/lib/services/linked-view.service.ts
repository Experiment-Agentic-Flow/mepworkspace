import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { IsometricScalesService } from '@hcworkspace/shared/drawings/data-access';
import { CanvasManager, MODES } from '@hcworkspace/shared/canvas-framework/util';
import ActiveCanvas from 'libs/shared/canvas-framework/util/src/lib/+state/active-canvas';
import { LinkedViewStep } from 'libs/shared/canvas-framework/util/src/lib/models/linked-view-step';
import { AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  temporaryLinks: AnnotationGroup[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;


  constructor(private canvasManager: CanvasManager, private annotationSerializer: AnnotationSerializer) {
  }

  linkAdded(linkedViewAnnotationGroup){
      

      
      this.temporaryLinks.push(linkedViewAnnotationGroup)
    
  }

}
