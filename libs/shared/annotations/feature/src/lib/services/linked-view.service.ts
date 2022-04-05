import { Injectable } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { AnnotationGroup, LinkedViewStep } from '@hcworkspace/shared/annotations/model';
import { take } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { LinkedViewTool} from '@hcworkspace/shared/canvas-framework/util';

@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  temporaryLinks: AnnotationGroup[] = []
  private currentStep: LinkedViewStep = LinkedViewStep.notStarted;
  private linkedViewTool: LinkedViewTool;


  constructor(private stateService: StateService) {
  }

  private setCurrentStep(){
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted){
      this.currentStep = LinkedViewStep.firstLinkAdded;
    }
    else{
      this.currentStep = LinkedViewStep.secondLinkAdded;
    }
  }

  linkAdded(linkedViewAnnotationGroup, linkedViewTool){
    this.temporaryLinks.push(linkedViewAnnotationGroup);
    this.linkedViewTool = linkedViewTool;
    this.setIsLinkedViewToolPaused(true)
    this.setCurrentStep();
  }

  getTemporaryLinksForDrawing(drawingId){
    return this.temporaryLinks.filter(x => x.drawingId === drawingId);
  }
  
  resetTemporaryLinkedViews(){
    this.temporaryLinks = [];
    this.setIsLinkedViewToolPaused(false);
    this.linkedViewTool = null;
    this.currentStep = LinkedViewStep.notStarted
  }

  setIsLinkedViewToolPaused(paused){
    if (!!this.linkedViewTool){
      this.linkedViewTool.paused = paused;
    }
  }

}
