import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScalesService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';

@Component({
  selector: 'mep-detached-graphical-takeoff-toolbar',
  templateUrl: './detached-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./detached-graphical-takeoff-toolbar.component.scss'],
})
export class DetachedGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnDestroy {
  @Input() disableScaledTools = false;
  @Output() toolSelected: EventEmitter<CanvasCommand> = new EventEmitter<CanvasCommand>();

  constructor(
    activeCanvasService: ActiveCanvasService,
    private scalesService: ScalesService,
    stateService: StateService,
    toolsService: ToolsService
  ) {
    super(activeCanvasService, toolsService, true, stateService.featureSaveOverlays$);

    this.scalesService.selectedScale$.pipe(takeUntilDestroyed()).subscribe((selectedScale) => {
      const isScaleNotSetOrIso = selectedScale ? selectedScale.scaleType === ScaleType.NoScale : true;

      this.nonTakeoffTools.forEach((tool) => {
        if ([AnnotationGroupType.dimension as string].includes(tool?.tool?.name)) {
          tool.enabled = !isScaleNotSetOrIso;
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }
}
