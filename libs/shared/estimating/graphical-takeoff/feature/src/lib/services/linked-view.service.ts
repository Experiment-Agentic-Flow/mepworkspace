import { Injectable, OnDestroy } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { BehaviorSubject, Subject } from 'rxjs';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({
  providedIn: 'root',
})
export class LinkedViewService implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  temporaryLinks: { linkedViewAnnotationGroup: AnnotationGroup; viewport: TransformMatrix }[] = [];
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;

  private onLinkingProgressChanged: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(LinkedViewStep.notStarted);
  linkingProgress$ = this.onLinkingProgressChanged.asObservable();

  constructor(private canvasManager: CanvasManager, private annotationsFacade: AnnotationsFacade) {}

  setCurrentStep() {
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted) {
      this.currentStep = LinkedViewStep.started;
    } else if (this.currentStep === LinkedViewStep.started) {
      this.currentStep = LinkedViewStep.firstLinkAdded;
    } else if (this.currentStep === LinkedViewStep.firstLinkAdded) {
      this.currentStep = LinkedViewStep.secondLinkAdded;
    } else {
      this.currentStep = LinkedViewStep.notStarted;
    }

    this.onLinkingProgressChanged.next(this.currentStep);
  }

  linkAdded(linkedViewAnnotationGroup: AnnotationGroup, viewport: TransformMatrix) {
    this.temporaryLinks.push({ linkedViewAnnotationGroup, viewport });
    this.setCurrentStep();

    if (this.currentStep === LinkedViewStep.firstLinkAdded) {
      this.canvasManager.pauseActiveTool();
    }

    if (this.currentStep === LinkedViewStep.secondLinkAdded) {
      this.canvasManager.endRun(false);
      this.saveLinkedView();
    }
  }

  getTemporaryLinksForDrawing(drawingId) {
    return this.temporaryLinks
      .filter((x) => x.linkedViewAnnotationGroup.drawingId === drawingId)
      .map((temporaryLink) => temporaryLink.linkedViewAnnotationGroup);
  }

  beginLinkingViews() {
    this.temporaryLinks = [];
    this.canvasManager.resumeActiveTool();
    this.currentStep = LinkedViewStep.started;
    this.onLinkingProgressChanged.next(LinkedViewStep.started);
  }

  resetTemporaryLinkedViews() {
    this.temporaryLinks = [];
    this.canvasManager.resumeActiveTool();
    this.currentStep = LinkedViewStep.notStarted;
    this.onLinkingProgressChanged.next(LinkedViewStep.notStarted);
  }

  isLinkingInProgress(): boolean {
    return this.currentStep === LinkedViewStep.started || this.currentStep === LinkedViewStep.firstLinkAdded;
  }

  saveLinkedView() {
    const openingLinkAnnotationSaveObject = <AnnotationGroupSaveObject>{
      annotationGroup: this.temporaryLinks[0].linkedViewAnnotationGroup,
      crudOperation: CrudOperation.save,
    };
    const closingLinkAnnotationSaveObject = <AnnotationGroupSaveObject>{
      annotationGroup: this.temporaryLinks[1].linkedViewAnnotationGroup,
      crudOperation: CrudOperation.save,
    };

    openingLinkAnnotationSaveObject.annotationGroup.annotations[0].linkedView = {
      linkedViewPartnerGroupId: closingLinkAnnotationSaveObject.annotationGroup.id,
      viewport: this.temporaryLinks[1].viewport,
      linkedViewPartnerDrawingId: closingLinkAnnotationSaveObject.annotationGroup.drawingId,
    };

    closingLinkAnnotationSaveObject.annotationGroup.annotations[0].linkedView = {
      linkedViewPartnerGroupId: openingLinkAnnotationSaveObject.annotationGroup.id,
      viewport: this.temporaryLinks[0].viewport,
      linkedViewPartnerDrawingId: openingLinkAnnotationSaveObject.annotationGroup.drawingId,
    };

    this.annotationsFacade.saveLinkedViewAnnotations([
      openingLinkAnnotationSaveObject,
      closingLinkAnnotationSaveObject,
    ]);
    this.temporaryLinks = [];
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
