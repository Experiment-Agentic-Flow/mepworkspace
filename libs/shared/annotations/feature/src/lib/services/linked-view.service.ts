import { Injectable } from '@angular/core';
import { AnnotationGroup, LinkedViewStep } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  onLinkAdded: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(LinkedViewStep.firstLinkAdded);
  linkAdded$ = this.onLinkAdded.asObservable();

  temporaryLinks: AnnotationGroup[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;  

  constructor(private canvasManager: CanvasManager) {}

  setCurrentStep(){
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted){
      this.currentStep = LinkedViewStep.firstLinkAdded;
    }
    else{
      this.currentStep = LinkedViewStep.secondLinkAdded;
    }
  }

  linkAdded(linkedViewAnnotationGroup){
    this.temporaryLinks.push(linkedViewAnnotationGroup);   
    this.canvasManager.pauseActiveTool()
    this.setCurrentStep();
  }

  getTemporaryLinksForDrawing(drawingId){
    return this.temporaryLinks.filter(x => x.drawingId === drawingId);
  }
  
  resetTemporaryLinkedViews(){
    this.temporaryLinks = [];
    this.canvasManager.resumeActiveTool();    
    this.currentStep = LinkedViewStep.notStarted
  }

  isLinkingInProgress(): boolean{
    return this.currentStep === LinkedViewStep.firstLinkAdded || this.currentStep === LinkedViewStep.secondLinkAdded;
  }


}
