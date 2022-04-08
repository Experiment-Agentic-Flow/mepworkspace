import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject } from 'rxjs';
import { LinkedViewStep } from '@hcworkspace/shared/views/model';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  temporaryLinks: {linkedViewAnnotationGroup: AnnotationGroup,  viewport: TransformMatrix}[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;  

  onLinkAdded: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(LinkedViewStep.notStarted);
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

  linkAdded(linkedViewAnnotationGroup: AnnotationGroup,viewport: TransformMatrix){
    this.temporaryLinks.push({linkedViewAnnotationGroup,viewport});   
    this.canvasManager.pauseActiveTool()
    this.setCurrentStep();
    this.onLinkAdded.next(this.currentStep);
  }

  getTemporaryLinksForDrawing(drawingId){
    return this.temporaryLinks.filter(x => x.linkedViewAnnotationGroup.drawingId === drawingId)
    .map(temporaryLink => temporaryLink.linkedViewAnnotationGroup);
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
