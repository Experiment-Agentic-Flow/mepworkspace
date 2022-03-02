import { Component } from '@angular/core';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import Utilities from 'libs/shared/canvas-framework/util/src/lib/core/utilities';

@Component({
  selector: 'mep-link-takeoff',
  templateUrl: './link-takeoff.component.html',
  styleUrls: ['./link-takeoff.component.scss'],
})
export class LinkTakeoffComponent {
  readonly nextTakeoff$ = this.activeCanvasService.nextTakeoff$;

  constructor(
    private activeCanvasService: ActiveCanvasService,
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

    this.canvasManager.cancelRun(false);

    // reset active tool
    Utilities.resetActiveTool();

    this.activeCanvasService.setNextTakeoff(nextTakeoff);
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
