import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, computed, effect, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { ScalesService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { isDetectedScaleInUse, isDetectedScaleNotFound } from '../../services/scale-detection.utils';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
})
export class MainGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnInit, OnDestroy {
  @ViewChild('scaleSelector', { static: false }) scaleSelector: NgSelectComponent;
  @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
  @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;

  readonly activeDrawing = input<Drawing>(undefined);
  readonly activeDrawingScaleId = computed(() => this.activeDrawing()?.scale?.id);
  readonly noScaleSet = computed(() => !this.activeDrawingScaleId());
  readonly isDetectedScaleInUse = computed(() => isDetectedScaleInUse(this.activeDrawing()));
  readonly isDetectedScaleNotFound = computed(() => isDetectedScaleNotFound(this.activeDrawing()));

  readonly availableScales = input<Scale[]>(undefined);
  readonly isScaleSelectorDisabled = input(false);
  readonly isMultiPageRunPanelOpen = input(false);

  readonly disabled = input(false);

  readonly isAutoCountResultsEnabled = input(false);
  readonly isDebugToolsEnabled = input(false);

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  readonly workspaceTools = this.toolsService.getWorkspaceTools();
  readonly drawingTools = this.toolsService.getDrawingTools();
  readonly debugTools = this.toolsService.getDebugTools();

  takeoffEditingDisabled = false;
  readonly shortcutToolsReadOnlyExceptCommands = [COMMAND.nextDrawing, COMMAND.previousDrawing];

  constructor(
    activeCanvasService: ActiveCanvasService,
    private legendProcessor: LegendProcessor,
    protected drawingsApi: DrawingsApi,
    protected scalesService: ScalesService,
    protected stateService: StateService,
    toolsService: ToolsService
  ) {
    super(activeCanvasService, false, toolsService);

    this.drawingsApi.renameContext$.pipe(takeUntilDestroyed()).subscribe((renameDrawingContext) => {
      const renameDrawingTool = this.drawingTools.find((tool) => tool.command === COMMAND.renameCurrentDrawing);
      if (renameDrawingTool) {
        renameDrawingTool.state = renameDrawingContext !== 'none';
      }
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

  onScaleChanged($event) {
    this.scaleChanged.emit({
      newScale: $event,
      previousScale: this.activeDrawing().scale,
    });
  }

  onScaleSelectorClosed() {
    this.scaleSelector.blur();
  }

  onCalibrateClicked($event) {
    this.scaleSelector.close();
    this.calibrateClickedEvent.emit($event);
  }

  openScaleSelector() {
    if (!this.isScaleSelectorDisabled()) {
      this.scaleSelector.open();
    }
  }

  openStyleSelector() {
    this.styleSelector.openStyleSelector();
  }

  openLayerSelector() {
    this.layerSelector.openLayerSelector();
  }

  setActiveLayerAndStyle(layer: LayerNode) {
    this.stateService.setActiveLayer(layer.id);

    if (layer.metadata.styleReferenceId) {
      this.stateService.setActiveStyle(layer.metadata.styleReferenceId);
    }
  }
}
