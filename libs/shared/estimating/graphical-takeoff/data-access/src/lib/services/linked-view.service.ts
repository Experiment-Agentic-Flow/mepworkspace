import { effect, Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  LinkedViewAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { map, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LinkedViewService implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  temporaryLinks: { linkedViewAnnotationGroup: AnnotationGroup<LinkedViewAnnotation>; viewport: TransformMatrix }[] =
    [];

  readonly linkingProgress$ = this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
    map((tool) => (tool?.name === AnnotationGroupType.linkedView ? tool.currentStep : undefined))
  );

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private canvasManager: CanvasManager
  ) {

    effect(() => {
      if (this.sharedGraphicalTakeoffFacade.canvasTool()?.name !== AnnotationGroupType.linkedView) {
        this.temporaryLinks = [];
      }
    });
  }

  setCurrentStep() {
    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    if (canvasTool?.name !== AnnotationGroupType.linkedView) {
      return;
    }

    let currentStep = canvasTool.currentStep;
    if (!currentStep || currentStep === LinkedViewStep.notStarted) {
      currentStep = LinkedViewStep.started;
    } else if (currentStep === LinkedViewStep.started) {
      currentStep = LinkedViewStep.firstLinkAdded;
    } else if (currentStep === LinkedViewStep.firstLinkAdded) {
      currentStep = LinkedViewStep.secondLinkAdded;
    } else {
      currentStep = LinkedViewStep.notStarted;
    }

    this.sharedGraphicalTakeoffFacade.setCanvasTool({ ...canvasTool, currentStep }, false);
  }

  linkAdded(linkedViewAnnotationGroup: AnnotationGroup<LinkedViewAnnotation>, viewport: TransformMatrix) {
    this.temporaryLinks.push({ linkedViewAnnotationGroup, viewport });
    this.setCurrentStep();

    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    if (canvasTool?.name !== AnnotationGroupType.linkedView) {
      return;
    }

    const currentStep = canvasTool.currentStep;
    if (currentStep === LinkedViewStep.firstLinkAdded) {
      this.canvasManager.pauseActiveTool();
    }

    if (currentStep === LinkedViewStep.secondLinkAdded) {
      this.saveLinkedView();
      this.canvasManager.endRun(false);
    }
  }

  getTemporaryLinksForDrawing(drawingId) {
    return this.temporaryLinks
      .filter((x) => x.linkedViewAnnotationGroup.drawingId === drawingId)
      .map((temporaryLink) => temporaryLink.linkedViewAnnotationGroup);
  }

  beginLinkingViews() {
    this.temporaryLinks = [];
    this.sharedGraphicalTakeoffFacade.setCanvasTool(
      {
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.started,
      },
      false
    );
  }

  cancel() {
    this.temporaryLinks = [];
    this.sharedGraphicalTakeoffFacade.cancelRun(false);
  }

  isLinkingInProgress(): boolean {
    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    if (canvasTool?.name !== AnnotationGroupType.linkedView) {
      return false;
    }

    const currentStep = canvasTool.currentStep;
    return currentStep === LinkedViewStep.started || currentStep === LinkedViewStep.firstLinkAdded;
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
      linkedViewUseRadius: true,
    };
    closingGroup.annotations[0].linkedView = {
      linkedViewPartnerGroupId: openingLinkAnnotationSaveObject.annotationGroup.id,
      viewport: this.temporaryLinks[0].viewport,
      linkedViewPartnerDrawingId: openingLinkAnnotationSaveObject.annotationGroup.drawingId,
      linkedViewUseRadius: true,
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
