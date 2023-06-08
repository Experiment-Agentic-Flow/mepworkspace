import { CanvasCommand, COMMAND } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ToolsService } from '../../services/tools.service';

export abstract class GraphicalTakeoffToolbar {
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];
  modeTools: CanvasCommand[];
  shortcutTools: CanvasCommand[];
  drawingTools: CanvasCommand[];

  readonly unsubscribe$ = new Subject();

  constructor(
    protected activeCanvasService: ActiveCanvasService,
    protected toolsService: ToolsService,
    protected isDetached: boolean,
    protected featureSaveOverlays$: Observable<boolean>
  ) {
    this.takeoffTools = toolsService.getTakeoffTools(isDetached);
    this.nonTakeoffTools = toolsService.getNonTakeoffTools(isDetached);
    this.modeTools = toolsService.getModeTools(isDetached);
    this.shortcutTools = toolsService.getShortcutTools(isDetached);
    this.drawingTools = toolsService.getDrawingTools();

    this.startSubscribes();
  }

  private startSubscribes() {
    this.activeCanvasService.activeTool$
      .pipe(
        filter((activeCanvasTool) => !!activeCanvasTool),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((activeCanvasTool) => {
        this.takeoffTools.concat(this.nonTakeoffTools).forEach((tool) => {
          if (tool.command === COMMAND.drawAnnotation) {
            tool.state = activeCanvasTool.name === tool.tool?.name;
          }
        });
      });

    this.activeCanvasService.polarMode$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePolar) {
          tool.state = value;
        }
      });
    });

    combineLatest([this.activeCanvasService.drawingCompareMode$, this.featureSaveOverlays$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([value, featureSaveOverlays]) => {
        this.drawingTools.forEach((tool) => {
          if (tool.command === COMMAND.drawingCompare && featureSaveOverlays) {
            tool.state = value;
          }
        });
      });

    this.activeCanvasService.isCrossHairEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleCrosshair) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.toggleAnnotations$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAnnotations) {
          tool.state = value;
        }
      });
    });

    this.activeCanvasService.pointText$.pipe(takeUntil(this.unsubscribe$)).subscribe((value) => {
      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePointText) {
          tool.state = value;
        }
      });
    });
  }
}
