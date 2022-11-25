import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { ScaleType, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/shared/canvas-framework/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss'],
})
export class CanvasToolbarComponent implements OnInit {
  @ViewChild('scaleSelector', { static: false }) scaleSelector;
  @ViewChild('styleSelector') styleSelector: StyleSelectorComponent;
  @ViewChild('layerSelector') layerSelector: LayerSelectorComponent;
  _selectedScaleId: string = '';
  TOOL_CATEGORY = TOOL_CATEGORY;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;
  isIsometric = false;

  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() availableScales: Scale[];
  @Input() isScaleSelectorDisabled = false;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() isMultiPageRunPanelOpen = false;
  @Input() calibrateDrawingButtonText: string;
  @Input() set selectedScale(scale: any) {
    this._selectedScaleId = scale?.id || '';
    this.isIsometric = scale?.scaleType === ScaleType.NoScale;
  }
  @Input() disabled = false;
  @Input() isAutoCountResultsEnabled: boolean;
  @Input() isDebugToolsEnabled: boolean;
  @Input() isRenameDrawingEnabled: boolean;
  @Input() styles: any;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];
  modeTools: CanvasCommand[];
  drawingTools: CanvasCommand[];
  debugTools: CanvasCommand[];
  linkedTakeoffTools: CanvasCommand[];
  shortcutTools: CanvasCommand[];
  enableStylesFeature$: Observable<boolean>;
  enableLayersFeature$: Observable<boolean>;

  constructor(toolsService: ToolsService, public stateService: StateService) {
    this.workspaceTools = toolsService.getWorkspaceTools();
    this.takeoffTools = toolsService.getTakeoffTools();
    this.nonTakeoffTools = toolsService.getNonTakeoffTools();
    this.modeTools = toolsService.getModeTools();
    this.drawingTools = toolsService.getDrawingTools();
    this.debugTools = toolsService.getDebugTools();
    this.linkedTakeoffTools = toolsService.getLinkedTakeoffTools();
    this.shortcutTools = toolsService.getShortcutTools();
    this.enableStylesFeature$ = stateService.featureStyles$;
    this.enableLayersFeature$ = stateService.featureLayers$;
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onScaleChanged($event) {
    this.scaleChanged.emit({
      newScale: $event,
      previousScale: this.activeDrawing.scale,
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
    if (!this.isScaleSelectorDisabled) {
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

  public ngOnInit(): void {
    //setTimeout to circumvent the ExpressionChangedAfterItWasCheckedError
    setTimeout(() => {
      if (this._selectedScaleId === '' && this.scaleSelector) {
        this.scaleSelector.open();
      }
    }, 500);
  }
}
