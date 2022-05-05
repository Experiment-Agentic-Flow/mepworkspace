import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager} from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { LinkedViewStep, View } from '@hcworkspace/shared/views/model';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
import { Guid } from 'guid-typescript';
import { StateService } from '../application-services/state.service';
import { filter, take, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LinkedViewService implements OnDestroy {
 
  readonly unsubscribe = new Subject();
  temporaryLinks: {linkedViewAnnotationGroup: AnnotationGroup,  viewport: TransformMatrix}[] = []
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;  
  linkedViewsLoaded$: Observable<boolean>;  

  private onLinkingInProgressChanged: BehaviorSubject<boolean> = new BehaviorSubject(false);
  linkingInProgress$ = this.onLinkingInProgressChanged.asObservable();

  constructor(
    private canvasManager: CanvasManager,     
    private stateService: StateService
  ){

    this.stateService.selectedEstimateId$.pipe(
      takeUntil(this.unsubscribe)).subscribe(estimateId => {
      this.stateService.loadViewsForEstimate(estimateId);
    });

    this.linkedViewsLoaded$ = this.stateService.linkedViewsLoaded$
    .pipe(
      takeUntil(this.unsubscribe),
      filter((isLoaded) => isLoaded === true));
  
  }

   loadLinkedViewsForDrawing(){
    this.stateService.linkedViewsForDrawing$.pipe(take(1)).subscribe((linkedViews) => {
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
      left: openingLinkAnnotationGroup.annotations[0].left,
      annotationGroupId: openingLinkAnnotationGroup.id
    }

    const closingLinkAnnotationGroup = this.temporaryLinks[1].linkedViewAnnotationGroup;
    const closingLinkView: View = {
      viewport: this.temporaryLinks[1].viewport,
      id: closingLinkViewId,     
      drawingId: closingLinkAnnotationGroup.drawingId,
      estimateJobId: closingLinkAnnotationGroup.estimateId,      
      linkedViewId: openingLinkViewId,
      top: closingLinkAnnotationGroup.annotations[0].top,
      left: closingLinkAnnotationGroup.annotations[0].left,
      annotationGroupId: closingLinkAnnotationGroup.id
    }

    this.stateService.createLinkedView(openingLinkView, closingLinkView);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
