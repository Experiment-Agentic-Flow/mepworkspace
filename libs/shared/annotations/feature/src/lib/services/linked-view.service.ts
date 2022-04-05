import { Injectable } from '@angular/core';
import { AnnotationGroup, LinkedViewStep } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  temporaryLinks: AnnotationGroup[] = []
  private currentStep: LinkedViewStep = LinkedViewStep.notStarted;  

  constructor(private canvasManager: CanvasManager) {
  }

  private setCurrentStep(){
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted){
      this.currentStep = LinkedViewStep.firstLinkAdded;
    }
    else{
      this.currentStep = LinkedViewStep.secondLinkAdded;
    }
  }

  linkAdded(linkedViewAnnotationGroup){
    this.temporaryLinks.push(linkedViewAnnotationGroup);   
    this.canvasManager.setIsLinkedViewToolPaused(true)
    this.setCurrentStep();
  }

  getTemporaryLinksForDrawing(drawingId){
    return this.temporaryLinks.filter(x => x.drawingId === drawingId);
  }
  
  resetTemporaryLinkedViews(){
    this.temporaryLinks = [];
    this.canvasManager.setIsLinkedViewToolPaused(false);    
    this.currentStep = LinkedViewStep.notStarted
  }


}
