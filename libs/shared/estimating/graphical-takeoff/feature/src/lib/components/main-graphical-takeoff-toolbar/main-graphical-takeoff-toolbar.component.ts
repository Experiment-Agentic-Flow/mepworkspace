import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, computed, effect, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { ScalesService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  ActiveCanvasService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
})
export class MainGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnInit, OnDestroy {
  @ViewChild(DrawingScaleSelectComponent) scaleSelector: DrawingScaleSelectComponent;
  @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
  @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;

  readonly activeDrawing = input<Drawing>(undefined);
  readonly noScaleSet = computed(() => !this.activeDrawing()?.scale?.id);

  readonly availableScales = input<Scale[]>(undefined);
  readonly isScaleSelectorDisabled = input(false);
  readonly isMultiPageRunPanelOpen = input(false);

  readonly disabled = input(false);

  readonly isAutoCountResultsEnabled = input(false);
  readonly isDebugToolsEnabled = input(false);

  @Output() scaleChanged = new EventEmitter<{
    newScale: Scale;
    previousScale: Scale;
  }>();
  @Output() toolSelected = new EventEmitter<any>();

  readonly workspaceTools = this.toolsService.getWorkspaceTools();
  readonly drawingTools = this.toolsService.getDrawingTools();
  readonly debugTools = this.toolsService.getDebugTools();

  takeoffEditingDisabled = false;

  constructor(
    activeCanvasService: ActiveCanvasService,
    protected drawingsApi: DrawingsApi,
    private legendProcessor: LegendProcessor,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    toolsService: ToolsService,
    protected scalesService: ScalesService,
    protected stateService: StateService
  ) {
    super(activeCanvasService, false, toolsService);

    this.drawingsApi.renameContext$.pipe(takeUntilDestroyed()).subscribe((renameDrawingContext) => {
      const renameDrawingTool = this.drawingTools.find((tool) => tool.command === COMMAND.renameCurrentDrawing);
      if (renameDrawingTool) {
        renameDrawingTool.state = renameDrawingContext !== 'none';
      }
    });

    this.sharedGraphicalTakeoffFacade.openLayerSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openLayerSelector();
    });
    this.sharedGraphicalTakeoffFacade.openStyleSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openStyleSelector();
    });

    effect(() => {
      const scale = this.activeDrawing()?.scale;
      const isScaleNotSetOrIso = !scale || scale.scaleType === ScaleType.NoScale;
      this.nonTakeoffTools.forEach((tool) => {
        if ([AnnotationGroupType.dimension as string].includes(tool?.tool?.name)) {
          tool.enabled = !isScaleNotSetOrIso;
        }
      });
    });

    effect(() => {
      const drawing = this.activeDrawing();
      const legendTool = this.modeTools.find((tool) => tool.command === COMMAND.toggleLegend);
      if (legendTool) {
        legendTool.state = this.legendProcessor.isLegendActive(drawing);
      }
    });

    effect(() => {
      const isAutoCountResultsEnabled = this.isAutoCountResultsEnabled();
      this.takeoffTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleAutoCountResults) {
          tool.state = isAutoCountResultsEnabled;
        }
      });
    });

    effect(() => {
      const isDebugToolsEnabled = this.isDebugToolsEnabled();
      this.debugTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleDebugTools) {
          tool.state = isDebugToolsEnabled;
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  ngOnInit(): void {
    this.activeCanvasService.activeTool$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeCanvasTool) => {
      this.workspaceTools.forEach((tool) => {
        tool.state = activeCanvasTool?.name === tool.tool?.name;
      });
    });

    this.activeCanvasService.takeoffEditingDisabled$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((takeoffEditingDisabled) => {
        this.takeoffEditingDisabled = takeoffEditingDisabled;

        this.workspaceTools.forEach((tool) => {
          tool.enabled = !takeoffEditingDisabled;
        });

        this.drawingTools.forEach((tool) => {
          if (tool.command === COMMAND.drawingCompare) {
            tool.enabled = !takeoffEditingDisabled;
          }
        });
      });
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onScaleChanged($event: { newScale: Scale; previousScale: Scale }) {
    this.scaleChanged.emit($event);
  }

  onCalibrateClicked() {
    this.sharedGraphicalTakeoffFacade.setPendingCalibration({ drawingId: this.activeDrawing().id });
  }

  openScaleSelector() {
    if (!this.isScaleSelectorDisabled()) {
      this.scaleSelector.open();
    }
  }

  private openStyleSelector() {
    this.styleSelector.openStyleSelector();
  }

  private openLayerSelector() {
    this.layerSelector.openLayerSelector();
  }

  setActiveLayerAndStyle(layer: LayerNode) {
    this.stateService.setActiveLayer(layer.id);

    if (layer.metadata.styleReferenceId) {
      this.stateService.setActiveStyle(layer.metadata.styleReferenceId);
    }
  }
}
