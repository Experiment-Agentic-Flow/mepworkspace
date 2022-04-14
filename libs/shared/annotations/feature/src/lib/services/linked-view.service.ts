import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject } from 'rxjs';
import { LinkedViewStep, View } from '@hcworkspace/shared/views/model';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
import { Guid } from 'guid-typescript';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class LinkedViewService {
 
  temporaryLinks: {linkedViewAnnotationGroup: AnnotationGroup,  viewport: TransformMatrix}[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;  

  private onLinkingInProgressChanged: BehaviorSubject<boolean> = new BehaviorSubject(false);
  linkingInProgress$ = this.onLinkingInProgressChanged.asObservable();

  constructor(
    private canvasManager: CanvasManager,     
    private stateService: StateService
  ){

    this.stateService.selectedEstimateId$.subscribe(estimateId => {
      this.stateService.loadViewsForEstimate(estimateId);
    });
   }

   init(){
    this.stateService.linkedViewsForDrawing$.subscribe((linkedViews) => {
      this.canvasManager.loadLinkedViews(linkedViews);
    });  
   }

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
      this.saveLinkedView();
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

  saveLinkedView(){
    const openingLinkAnnotationGroup = this.temporaryLinks[0].linkedViewAnnotationGroup;
    const openingLinkViewId = Guid.create().toString();
    const closingLinkViewId = Guid.create().toString();

    const openingLinkView: View = {
      viewport: this.temporaryLinks[0].viewport,
      id: openingLinkViewId,     
      drawingId: openingLinkAnnotationGroup.drawingId,
      estimateJobId: openingLinkAnnotationGroup.estimateId,      
      linkedViewId: closingLinkViewId,
      top: openingLinkAnnotationGroup.annotations[0].top,
      left: openingLinkAnnotationGroup.annotations[0].left
    }

    const closingLinkAnnotationGroup = this.temporaryLinks[1].linkedViewAnnotationGroup;
    const closingLinkView: View = {
      viewport: this.temporaryLinks[1].viewport,
      id: closingLinkViewId,     
      drawingId: closingLinkAnnotationGroup.drawingId,
      estimateJobId: closingLinkAnnotationGroup.estimateId,      
      linkedViewId: openingLinkViewId,
      top: closingLinkAnnotationGroup.annotations[0].top,
      left: closingLinkAnnotationGroup.annotations[0].left
    }

    this.stateService.createLinkedView(openingLinkView, closingLinkView);
  }
}
