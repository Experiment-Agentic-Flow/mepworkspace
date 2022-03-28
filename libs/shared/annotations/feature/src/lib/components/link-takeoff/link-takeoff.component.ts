import { Component } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import cloneDeep from 'lodash-es/cloneDeep';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
})
export class LinkTakeoffComponent {
  readonly nextTakeoff$ = this.activeCanvasService.nextTakeoff$;

  readonly isUnlinkedTakeoffSelected$ = this.annotationsFacade.selectedAnnotationGroup$.pipe(
    map((group) => {
      // if errors are not caught the observable will stop emitting
      try {
        if (!group || group.estimateLineItemId) {
          return false;
        }
        const annotationGroupType = group.annotations[0].groupType;
        switch (this.activeCanvasService.nextTakeoff.toolName) {
          case AnnotationsConstants.GROUP_TYPE.connectedLine: {
            return annotationGroupType === AnnotationsConstants.GROUP_TYPE.connectedLine;
          }
          case AnnotationsConstants.GROUP_TYPE.pointGroup: {
            return (
              annotationGroupType === AnnotationsConstants.GROUP_TYPE.pointGroup ||
              annotationGroupType === AnnotationsConstants.GROUP_TYPE.searchResults
            );
          }
          default:
            return false;
        }
      } catch {
        return false;
      }
    })
  );

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationsFacade: AnnotationsFacade,
    private canvasManager: CanvasManager,
    private toolsProvider: ToolsProvider
  ) {}

  cancel() {
    const nextTakeoff = { ...this.activeCanvasService.nextTakeoff };

    if (nextTakeoff.isLinkToEstimatingStep) {
      this.activeCanvasService.setNextTakeoff(nextTakeoff);
      //set active tool
      const tool = this.getToolByName(nextTakeoff.toolName);
      this.canvasManager.setTakeoffTool(tool, nextTakeoff.takeoffId);
    } else {
      this.canvasManager.cancelRun(false);
    }
  }

  goToLinkToEstimatingStep() {
    const nextTakeoff = { ...this.activeCanvasService.nextTakeoff };
    nextTakeoff.isLinkToEstimatingStep = true;

    this.canvasManager.cancelRun(true);

    this.activeCanvasService.setNextTakeoff(nextTakeoff);
  }

  linkSelectedAnnotationGroup() {
    this.annotationsFacade.selectedAnnotationGroup$
      .pipe(
        take(1),
        map((group) => cloneDeep(group) as AnnotationGroup)
      )
      .subscribe((group) => {
        // clearing selection immediately so the button is no longer active while annotations are saving
        this.canvasManager.clearSelection();

        const nextTakeoffId = this.activeCanvasService.nextTakeoff.takeoffId;

        group.estimateLineItemId = nextTakeoffId;
        group.annotations.forEach((annotation) => {
          annotation.takeoffId = nextTakeoffId;
        });

        this.annotationsFacade.updateAnnotationGroup(group);
      });
  }

  private getToolByName(toolName: string) {
    switch (toolName) {
      case AnnotationsConstants.GROUP_TYPE.connectedLine: {
        return this.toolsProvider.connectedLine;
      }
      case AnnotationsConstants.GROUP_TYPE.pointGroup: {
        return this.toolsProvider.pointGroup;
      }
      default: {
        throw new Error(`Failed to get tool by name="${toolName}, not supported`);
      }
    }
  }
}
