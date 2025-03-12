import { Injectable, OnDestroy } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
  LinkedViewAnnotation,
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
  temporaryLinks: { linkedViewAnnotationGroup: AnnotationGroup<LinkedViewAnnotation>; viewport: TransformMatrix }[] =
    [];
  currentStep: LinkedViewStep = LinkedViewStep.notStarted;

  private onLinkingProgressChanged: BehaviorSubject<LinkedViewStep> = new BehaviorSubject(LinkedViewStep.notStarted);
  linkingProgress$ = this.onLinkingProgressChanged.asObservable();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager
  ) {}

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

  linkAdded(linkedViewAnnotationGroup: AnnotationGroup<LinkedViewAnnotation>, viewport: TransformMatrix) {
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
    const openingGroup = this.temporaryLinks[0].linkedViewAnnotationGroup;
    const openingLinkAnnotationSaveObject = <AnnotationGroupSaveObject>{
      annotationGroup: openingGroup,
      crudOperation: CrudOperation.save,
    };

    const closingGroup = this.temporaryLinks[1].linkedViewAnnotationGroup;
    const closingLinkAnnotationSaveObject = <AnnotationGroupSaveObject>{
      annotationGroup: closingGroup,
      crudOperation: CrudOperation.save,
    };

    openingGroup.annotations[0].linkedView = {
      linkedViewPartnerGroupId: closingLinkAnnotationSaveObject.annotationGroup.id,
      viewport: this.temporaryLinks[1].viewport,
      linkedViewPartnerDrawingId: closingLinkAnnotationSaveObject.annotationGroup.drawingId,
      linkedViewResizable: true,
    };
    closingGroup.annotations[0].linkedView = {
      linkedViewPartnerGroupId: openingLinkAnnotationSaveObject.annotationGroup.id,
      viewport: this.temporaryLinks[0].viewport,
      linkedViewPartnerDrawingId: openingLinkAnnotationSaveObject.annotationGroup.drawingId,
      linkedViewResizable: true,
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
