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

  private onLinkingInProgressChanged: BehaviorSubject<boolean> = new BehaviorSubject(false);
  linkingInProgress$ = this.onLinkingInProgressChanged.asObservable();

  constructor(private canvasManager: CanvasManager) {}

  setCurrentStep(){
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted){
      this.currentStep = LinkedViewStep.firstLinkAdded;
    }
    else if (this.currentStep === LinkedViewStep.firstLinkAdded){
      this.currentStep = LinkedViewStep.secondLinkAdded;
    }
    else{
      this.currentStep = LinkedViewStep.notStarted;
    }

    this.onLinkingInProgressChanged.next(this.isLinkingInProgress());
  }

  linkAdded(linkedViewAnnotationGroup: AnnotationGroup,viewport: TransformMatrix){
    this.temporaryLinks.push({linkedViewAnnotationGroup,viewport});   
    this.setCurrentStep();
   
    if (this.currentStep === LinkedViewStep.firstLinkAdded){
      this.canvasManager.pauseActiveTool()
    }

    if (this.currentStep === LinkedViewStep.secondLinkAdded){
      this.canvasManager.endRun(false);
    }
  }

  getTemporaryLinksForDrawing(drawingId){
    return this.temporaryLinks.filter(x => x.linkedViewAnnotationGroup.drawingId === drawingId)
    .map(temporaryLink => temporaryLink.linkedViewAnnotationGroup);
  }
  
  resetTemporaryLinkedViews(){
    this.temporaryLinks = [];
    this.canvasManager.resumeActiveTool();    
    this.currentStep = LinkedViewStep.notStarted
    this.onLinkingInProgressChanged.next(false);
  }

  isLinkingInProgress(): boolean{
    return this.currentStep === LinkedViewStep.firstLinkAdded;
  }
}
