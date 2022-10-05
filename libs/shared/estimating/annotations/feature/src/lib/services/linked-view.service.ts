import { Injectable, OnDestroy } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { LinkedViewStep } from '@hcworkspace/shared/views/model';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ViewportScroller } from '@angular/common';
@Injectable({
  providedIn: 'root',
})
export class LinkedViewService implements OnDestroy {
  readonly unsubscribe = new Subject();
  temporaryLinks: { linkedViewAnnotationGroup: AnnotationGroup; viewport: TransformMatrix }[] = [];
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;

  private onLinkingInProgressChanged: BehaviorSubject<boolean> = new BehaviorSubject(false);
  linkingInProgress$ = this.onLinkingInProgressChanged.asObservable();

  constructor(private canvasManager: CanvasManager, private annotationsFacade: AnnotationsFacade) {}

  setCurrentStep() {
    if (!this.currentStep || this.currentStep === LinkedViewStep.notStarted) {
      this.currentStep = LinkedViewStep.firstLinkAdded;
    } else if (this.currentStep === LinkedViewStep.firstLinkAdded) {
      this.currentStep = LinkedViewStep.secondLinkAdded;
    } else {
      this.currentStep = LinkedViewStep.notStarted;
    }

    this.onLinkingInProgressChanged.next(this.isLinkingInProgress());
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

  linkMoved(selectedGroup: AnnotationGroup,) {
    this.annotationsFacade.moveLinkedViewAnnotation(selectedGroup);
  }

  getTemporaryLinksForDrawing(drawingId) {
    return this.temporaryLinks
      .filter((x) => x.linkedViewAnnotationGroup.drawingId === drawingId)
      .map((temporaryLink) => temporaryLink.linkedViewAnnotationGroup);
  }

  resetTemporaryLinkedViews() {
    this.temporaryLinks = [];
    this.canvasManager.resumeActiveTool();
    this.currentStep = LinkedViewStep.notStarted;
    this.onLinkingInProgressChanged.next(false);
  }

  isLinkingInProgress(): boolean {
    return this.currentStep === LinkedViewStep.firstLinkAdded;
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
