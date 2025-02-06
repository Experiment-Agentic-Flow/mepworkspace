import { Component, computed, effect, EventEmitter, input, OnDestroy, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, scaleCalibrationToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Subject } from 'rxjs';
import { FeatureFlags } from '../../../../../graphical-takeoff-flags';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
})
export class MainGraphicalTakeoffToolbarComponent implements OnDestroy {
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

  readonly debugTools = this.toolsService.getDebugTools();

  readonly takeoffEditingDisabled = this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled;

  readonly enableAreaTool = toSignal(this.stateService.enableAreaTool$);
  readonly enableAutoCountTool = toSignal(this.stateService.enableAutoCountTool$);

  readonly workspacesButtonsDataSource = [
    this.toolbarButtonsConfig.rectangularWorkspace,
    this.toolbarButtonsConfig.polygonWorkspace,
  ];

  readonly takeoffButtonsDataSource = computed(() => {
    const data: ToolbarButtonData[] = [];
    if (this.enableAreaTool()) {
      data.push(this.toolbarButtonsConfig.areaTakeoff);
    }
    data.push(this.toolbarButtonsConfig.lengthTakeoff);
    data.push(this.toolbarButtonsConfig.manualCountTakeoff);
    if (this.enableAutoCountTool()) {
      data.push(this.toolbarButtonsConfig.autoCount);
    }
    return data;
  });

  readonly nonTakeoffButtonsDataSource = [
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

  readonly modeButtonsDataSource = [
    this.toolbarButtonsConfig.legend,
    this.toolbarButtonsConfig.toggleAnnotations,
    this.toolbarButtonsConfig.pointText,
    this.toolbarButtonsConfig.crosshair,
    this.toolbarButtonsConfig.polar,
  ];

  private readonly enableInAppMeasurementSummary = computed(
    () =>
      this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_InAppMeasurementSummary)() &&
      !this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_3dQuantityTakeoff)()
  );

  readonly drawingUtilitySettingsDataSource = computed(() => {
    const data: ToolbarButtonData[] = [];

    data.push(this.toolbarButtonsConfig.drawingCompare);
    data.push(this.toolbarButtonsConfig.renameCurrentDrawing);

    if (!this.enableInAppMeasurementSummary()) {
      data.push(this.toolbarButtonsConfig.measurementSummary);
    }

    if (this.enableInAppMeasurementSummary()) {
      data.push(this.toolbarButtonsConfig.inAppMeasurementSummary);
    }

    data.push(this.toolbarButtonsConfig.downloadActiveDrawing);

    return data;
  });

  readonly unsubscribe$ = new Subject<void>();

  constructor(
    private toolbarButtonsConfig: ToolbarButtonsConfig,
    protected stateService: StateService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private toolsService: ToolsService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.sharedGraphicalTakeoffFacade.openLayerSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openLayerSelector();
    });
    this.sharedGraphicalTakeoffFacade.openStyleSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openStyleSelector();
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

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onScaleChanged($event: { newScale: Scale; previousScale: Scale }) {
    this.scaleChanged.emit($event);
  }

  onCalibrateClicked() {
    this.sharedGraphicalTakeoffFacade.setCanvasTool(
      { name: scaleCalibrationToolName, pendingCalibration: { drawingId: this.activeDrawing().id, scale: undefined } },
      false
    );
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
