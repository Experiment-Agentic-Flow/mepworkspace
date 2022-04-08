import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject } from 'rxjs';
import { LinkedViewStep } from '@hcworkspace/shared/views/model';

@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {

  temporaryLinks: AnnotationGroup[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;  

  onLinkAdded: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(this.currentStep);
  linkAdded$ = this.onLinkAdded.asObservable();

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
    this.onLinkAdded.next(this.currentStep);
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
