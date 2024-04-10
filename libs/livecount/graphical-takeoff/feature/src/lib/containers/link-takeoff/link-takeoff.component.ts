import { Component } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
})
export class LinkTakeoffComponent {
  readonly nextTakeoff$ = this.graphicalTakeoffApi.nextTakeoff$;

  readonly canLinkSelectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$.pipe(
    map((group) => {
      // if errors are not caught the observable will stop emitting
      try {
        return this.annotationObjectInfo.canBeLinkedWithEstimating(
          group?.annotations[0],
          this.graphicalTakeoffApi.nextTakeoff?.command.tool.name as AnnotationGroupType
        );
      } catch {
        return false;
      }
    })
  );

  constructor(
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {}

  cancel() {
    const nextTakeoff = { ...this.graphicalTakeoffApi.nextTakeoff };

    if (nextTakeoff.isLinkToEstimatingStep) {
      this.canvasManager.cancelLinkToEstimatingStep();
    } else {
      this.canvasManager.cancelRun(false);
    }
  }

  goToLinkToEstimatingStep() {
    const nextTakeoff = { ...this.graphicalTakeoffApi.nextTakeoff };
    nextTakeoff.isLinkToEstimatingStep = true;

    this.canvasManager.cancelRun(true);

    this.graphicalTakeoffApi.setNextTakeoff(nextTakeoff);
  }

  linkSelectedAnnotationGroup() {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(take(1)).subscribe((group) => {
      // clearing selection immediately so the button is no longer active while annotations are saving
      this.canvasManager.clearSelection();

      const nextTakeoffId = this.graphicalTakeoffApi.nextTakeoff.takeoffId;
      this.annotationsFacade.linkAnnotationGroup(group.id, nextTakeoffId);
    });
  }
}
