import { effect, Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  LinkedViewAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { map, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LinkedViewService implements OnDestroy {
  readonly unsubscribe = new Subject<void>();
  temporaryLinks: { linkedViewAnnotationGroup: LinkedViewAnnotationGroup; viewport: TransformMatrix }[] = [];

  readonly linkingProgress$ = this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
    map((tool) => (tool?.name === AnnotationGroupType.linkedView ? tool.currentStep : undefined))
  );

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    effect(() => {
      if (this.sharedGraphicalTakeoffFacade.canvasTool()?.name !== AnnotationGroupType.linkedView) {
        this.temporaryLinks = [];
      }
    });
  }

  linkAdded(linkedViewAnnotationGroup: LinkedViewAnnotationGroup, viewport: TransformMatrix) {
    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    if (canvasTool?.name !== AnnotationGroupType.linkedView) {
      return;
    }

    this.temporaryLinks.push({ linkedViewAnnotationGroup, viewport });

    if (canvasTool.currentStep === LinkedViewStep.addingFirstLink) {
      this.sharedGraphicalTakeoffFacade.setCanvasTool(
        { ...canvasTool, currentStep: LinkedViewStep.addingSecondLink },
        false
      );
    } else {
      this.saveLinkedView();
      this.sharedGraphicalTakeoffFacade.endRun();
    }
  }

  getTemporaryLinksForDrawing(drawingId: string) {
    return this.temporaryLinks
      .filter((x) => x.linkedViewAnnotationGroup.drawingId === drawingId)
      .map((temporaryLink) => temporaryLink.linkedViewAnnotationGroup);
  }

  beginLinkingViews() {
    this.temporaryLinks = [];
    this.sharedGraphicalTakeoffFacade.setCanvasTool(
      {
        name: AnnotationGroupType.linkedView,
        currentStep: LinkedViewStep.addingFirstLink,
      },
      false
    );
  }

  isLinkingInProgress(): boolean {
    const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
    return canvasTool?.name === AnnotationGroupType.linkedView;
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
