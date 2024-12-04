import { Component, effect, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand, COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';

@Component({
  selector: 'mep-detached-graphical-takeoff-toolbar',
  templateUrl: './detached-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./detached-graphical-takeoff-toolbar.component.scss'],
})
export class DetachedGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnChanges, OnDestroy {
  @Input() disableScaledTools = false;
  @Input() selectedDrawing: Drawing;
  @Output() toolSelected: EventEmitter<CanvasCommand> = new EventEmitter<CanvasCommand>();

  constructor(
    drawingCompareApi: DrawingCompareApi,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    toolsService: ToolsService
  ) {
    super(drawingCompareApi, true, sharedGraphicalTakeoffFacade, toolsService);

    effect(() => {
      const isPointTextActive = this.sharedGraphicalTakeoffFacade.pointText();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePointText) {
          tool.state = isPointTextActive;
        }
      });
    });

    effect(() => {
      const isCrossHairEnabled = this.sharedGraphicalTakeoffFacade.isCrossHairEnabled();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleCrosshair) {
          tool.state = isCrossHairEnabled;
        }
      });
    });

    effect(() => {
      const isPolarModeActive = this.sharedGraphicalTakeoffFacade.polarMode();

      this.modeTools.forEach((tool) => {
        if (tool.command === COMMAND.togglePolar) {
          tool.state = isPolarModeActive;
        }
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.selectedDrawing) {
      const isScaleNotSetOrIso = changes.selectedDrawing.currentValue?.scale
        ? changes.selectedDrawing.currentValue.scale.scaleType === ScaleType.NoScale
        : true;

      this.nonTakeoffTools.forEach((tool) => {
        if ([AnnotationGroupType.dimension as string].includes(tool?.tool?.name)) {
          tool.enabled = !isScaleNotSetOrIso;
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }
}
