import { OnDestroy } from '@angular/core';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ToolsService } from '../../services/tools.service';

export abstract class GraphicalTakeoffToolbar implements OnDestroy {
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];
  modeTools: CanvasCommand[];
  shortcutTools: CanvasCommand[];
  drawingTools: CanvasCommand[];

  readonly unsubscribe$ = new Subject<void>();

  constructor(
    protected activeCanvasService: ActiveCanvasService,
    protected isDetached: boolean,
    protected toolsService: ToolsService
  ) {
    this.takeoffTools = toolsService.getTakeoffTools(isDetached);
    this.nonTakeoffTools = toolsService.getNonTakeoffTools(isDetached);
    this.modeTools = toolsService.getModeTools(isDetached);
    this.shortcutTools = toolsService.getShortcutTools(isDetached);
    this.drawingTools = toolsService.getDrawingTools();

    this.startSubscribes();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private startSubscribes() {
    this.activeCanvasService.activeTool$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeCanvasTool) => {
      this.takeoffTools.concat(this.nonTakeoffTools).forEach((tool) => {
        if (tool.command === COMMAND.drawAnnotation) {
          tool.state = activeCanvasTool?.name === tool.tool?.name;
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

    this.activeCanvasService.drawingCompareMode$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.drawingTools.forEach((tool) => {
          if (tool.command === COMMAND.drawingCompare) {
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
      for (let i = 0; i < this.modeTools.length; i++) {
        const tool = this.modeTools[i];
        if (tool.command === COMMAND.togglePointText) {
          this.modeTools[i] = { ...tool, state: value };
        }
      }
      // this.modeTools.forEach((tool) => {
      //   if (tool.command === COMMAND.togglePointText) {
      //     tool.state = value;
      //   }
      // });
    });
  }
}
