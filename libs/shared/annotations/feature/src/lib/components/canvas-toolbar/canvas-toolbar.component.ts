import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, KEY_BINDING_ACTION, ScaleType, TOOL_CATEGORY} from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss']
})
export class CanvasToolbarComponent implements OnInit {
  @ViewChild('scaleSelector', { static: false }) scaleSelector;
  _selectedScaleId: string = '';
  @Input() keybindings = null;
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
  @Input() styles: any;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  takeoffBindings: { 'count': string, 'length': string };
  nonTakeoffTools: CanvasCommand[];
  nonTakeoffBindings: { 'polygon': string };
  modeTools: CanvasCommand[];
  modeBindings: { 'copyAnnotations': string, 'pasteAnnotations': string, 'polar': string, 'disconnect': string, 'uncount': string, 'undo': string, search: 'string' };
  drawingTools: CanvasCommand[];
  debugTools: CanvasCommand[];
  linkedTakeoffTools: CanvasCommand[];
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
    this.enableStylesFeature$ = stateService.featureStyles$;
    this.enableLayersFeature$ = stateService.featureLayers$;
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onScaleChanged($event) {
    this.scaleChanged.emit({
      newScale: $event,
      previousScale: this.activeDrawing.scale
    });
  }

  onCalibrateClicked($event) {
    this.scaleSelector.close();
    this.calibrateClickedEvent.emit($event);
  }

  openScaleSelector() {
    if(!this.isScaleSelectorDisabled) {
      this.scaleSelector.open();
    }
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
    }, 500)
    
    this.nonTakeoffBindings = { 'polygon': this.keybindings[KEY_BINDING_ACTION.polygon] };
    this.takeoffBindings = { 'count': this.keybindings[KEY_BINDING_ACTION.count], 'length': this.keybindings[KEY_BINDING_ACTION.length] };
    this.modeBindings = {
      'copyAnnotations': this.keybindings[KEY_BINDING_ACTION.copyAnnotations], 'pasteAnnotations': this.keybindings[KEY_BINDING_ACTION.pasteAnnotations],
      'polar': this.keybindings[KEY_BINDING_ACTION.polar], 'disconnect': this.keybindings[KEY_BINDING_ACTION.disconnect],
      'uncount': this.keybindings[KEY_BINDING_ACTION.uncount], 'undo': this.keybindings[KEY_BINDING_ACTION.undo],
      'search': this.keybindings[KEY_BINDING_ACTION.search]
    };
  }

}
