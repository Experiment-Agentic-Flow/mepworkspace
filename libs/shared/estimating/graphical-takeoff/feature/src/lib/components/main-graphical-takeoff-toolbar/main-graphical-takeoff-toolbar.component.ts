import {
  Component,
  computed,
  ElementRef,
  EventEmitter,
  input,
  OnDestroy,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { Layer } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { scaleCalibrationToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData, ToolbarButtonDataGroup } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';

@Component({
  selector: 'mep-main-graphical-takeoff-toolbar',
  templateUrl: './main-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./main-graphical-takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MainGraphicalTakeoffToolbarComponent implements OnDestroy {
  @ViewChild(DrawingScaleSelectComponent) scaleSelector: DrawingScaleSelectComponent;
  @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
  @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;

  readonly isSearchTextVisible = this.textSearchApiService.isSearchTextVisible;

  readonly activeDrawing = input<Drawing>(undefined);
  readonly availableScales = input<Scale[]>(undefined);
  readonly isScaleSelectorDisabled = input(false);
  readonly isMultiPageRunPanelOpen = input(false);
  readonly disabled = input(false);

  @Output() scaleChanged = new EventEmitter<{
    newScale: Scale;
    previousScale: Scale;
  }>();

  readonly takeoffEditingDisabled = this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled;

  readonly enableAutoCountTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_AutoCount');
  readonly enableTextSearchTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_TextSearch');

  readonly workspacesButtonsDataSource = [
    this.toolbarButtonsConfig.rectangularWorkspace,
    this.toolbarButtonsConfig.polygonWorkspace,
  ];

  readonly takeoffButtonsDataSource = computed(() => {
    const data: (ToolbarButtonData | ToolbarButtonDataGroup)[] = [];
    if (this.sharedGraphicalTakeoffFeatures.areaTool()) {
      data.push(this.toolbarButtonsConfig.areaTakeoff);
    }

    data.push(this.toolbarButtonsConfig.lengthTakeoff);

    if (this.sharedGraphicalTakeoffFeatures.autoBranching()) {
      data.push(this.toolbarButtonsConfig.autoBranching);
    }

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
    this.toolbarButtonsConfig.pen,
    this.toolbarButtonsConfig.dimension,
    this.toolbarButtonsConfig.linkedView,
    this.toolbarButtonsConfig.image,
  ];

  readonly modeButtonsDataSource = computed(() => {
    const data: ToolbarButtonData[] = [];
    data.push(this.toolbarButtonsConfig.legend);
    data.push(this.toolbarButtonsConfig.toggleAnnotations);
    data.push(this.toolbarButtonsConfig.pointText);
    if (this.enableTextSearchTool()) {
      data.push(this.toolbarButtonsConfig.searchText);
    }
    data.push(this.toolbarButtonsConfig.crosshair);
    data.push(this.toolbarButtonsConfig.polar);
    return data;
  });

  readonly drawingUtilitySettingsDataSource = [
    this.toolbarButtonsConfig.measurementSummary,
    this.toolbarButtonsConfig.downloadActiveDrawing,
  ];

  readonly debugButtonsDataSource = computed(() => {
    const data: ToolbarButtonData[] = [];
    if (this.sharedGraphicalTakeoffFeatures.debugPanel()) {
      data.push(this.toolbarButtonsConfig.debug);
    }
    return data;
  });

  readonly unsubscribe$ = new Subject<void>();

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private toolbarButtonsConfig: ToolbarButtonsConfig,
    protected stateService: StateService,
    private elementRef: ElementRef,
    private textSearchApiService: TextSearchApiService
  ) {
    this.sharedGraphicalTakeoffFacade.openLayerSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openLayerSelector();
    });
    this.sharedGraphicalTakeoffFacade.openStyleSelector$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.openStyleSelector();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  getSearchTextButtonRect(): DOMRect | null {
    const btn = this.elementRef.nativeElement.querySelector('[data-test-id="canvasToolSearchText"]');
    return btn ? (btn as HTMLElement).getBoundingClientRect() : null;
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

  setActiveLayerAndStyle(layer: Layer) {
    this.stateService.setActiveLayer(layer.id);

    if (layer.styleId) {
      this.stateService.setActiveStyle(layer.styleId);
    }
  }
}
