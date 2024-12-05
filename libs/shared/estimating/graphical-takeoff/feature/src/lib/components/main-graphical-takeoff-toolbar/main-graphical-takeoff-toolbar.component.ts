import { Component, computed, effect, EventEmitter, input, OnDestroy, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from '../canvas-toolbar/graphical-takeoff-toolbar';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
})
export class MainGraphicalTakeoffToolbarComponent extends GraphicalTakeoffToolbar implements OnDestroy {
  @ViewChild(DrawingScaleSelectComponent) scaleSelector: DrawingScaleSelectComponent;
  @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
  @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;

  readonly activeDrawing = input<Drawing>(undefined);
  readonly noScaleSet = computed(() => !this.activeDrawing()?.scale?.id);

  readonly availableScales = input<Scale[]>(undefined);
  readonly isScaleSelectorDisabled = input(false);
  readonly isMultiPageRunPanelOpen = input(false);

  readonly disabled = input(false);

  readonly isDebugToolsEnabled = input(false);

  @Output() scaleChanged = new EventEmitter<{
    newScale: Scale;
    previousScale: Scale;
  }>();
  @Output() toolSelected = new EventEmitter<any>();

  readonly drawingTools = this.toolsService.getDrawingTools();
  readonly debugTools = this.toolsService.getDebugTools();

  readonly takeoffEditingDisabled = this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled;

  workspacesButtonsDataSource = [
    this.toolbarButtonsConfig.rectangularWorkspace,
    this.toolbarButtonsConfig.polygonWorkspace,
  ];

  takeoffButtonsDataSource: ToolbarButtonData[] = [
    this.toolbarButtonsConfig.lengthTakeoff,
    this.toolbarButtonsConfig.manualCountTakeoff,
  ];

  nonTakeoffButtonsDataSource = [
    this.toolbarButtonsConfig.polygon,
    this.toolbarButtonsConfig.rectangle,
    this.toolbarButtonsConfig.circle,
    this.toolbarButtonsConfig.note,
    this.toolbarButtonsConfig.arrow,
    this.toolbarButtonsConfig.lineHighlighter,
    this.toolbarButtonsConfig.freehandHighlighter,
    this.toolbarButtonsConfig.dimension,
    this.toolbarButtonsConfig.linkedView,
    this.toolbarButtonsConfig.image,
  ];

  constructor(
    drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private toolbarButtonsConfig: ToolbarButtonsConfig,
    protected stateService: StateService,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    toolsService: ToolsService
  ) {
    super(drawingCompareApi, false, sharedGraphicalTakeoffFacade, toolsService);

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

    const enableAreaTool = toSignal(this.stateService.enableAreaTool$)();
    const enableAutoCountTool = toSignal(this.stateService.enableAutoCountTool$)();

    if (enableAreaTool) {
      this.takeoffButtonsDataSource.unshift(this.toolbarButtonsConfig.areaTakeoff);
    }

    if (enableAutoCountTool) {
      this.takeoffButtonsDataSource.push(this.toolbarButtonsConfig.autoCount);
    }

    effect(() => {
      const drawing = this.activeDrawing();
      const legendTool = this.modeTools.find((tool) => tool.command === COMMAND.toggleLegend);
      if (legendTool) {
        legendTool.state = Boolean(drawing?.legend?.active);
      }
    });

    effect(() => {
      const isDebugToolsEnabled = this.isDebugToolsEnabled();
      this.debugTools.forEach((tool) => {
        if (tool.command === COMMAND.toggleDebugTools) {
          tool.state = isDebugToolsEnabled;
        }
      });
    });

    effect(() => {
      this.drawingTools.forEach((tool) => {
        if (tool.command === COMMAND.drawingCompare) {
          tool.enabled = !this.takeoffEditingDisabled();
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
