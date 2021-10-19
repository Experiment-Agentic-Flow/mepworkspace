import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, Style, TOOL_CATEGORY} from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/shared/drawings/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss']
})
export class CanvasToolbarComponent implements OnInit {
  @ViewChild('scaleSelector', { static: false }) scaleSelector;
  _selectedScaleId: string = '';
  _selectedStyleId: string;
  selectedOrDefaultStyle;
  keybindings = null;
  TOOL_CATEGORY = TOOL_CATEGORY;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;

  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() availableScales: Scale[];
  @Input() isScaleSelectorDisabled = false;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() calibrateDrawingButtonText: string;
  @Input() set selectedScale(scale: any) {
    this._selectedScaleId = scale?.id || '';
  }

  @Input() set selectedStyle(styleId: any) {
    this._selectedStyleId = styleId || '';
  }
  @Input() disabled = false;
  @Input() isAutoCountResultsEnabled: boolean;
  @Input() styles: any;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() styleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];

  constructor(toolsService: ToolsService, public stateService: StateService) {
    this.workspaceTools = toolsService.getWorkspaceTools();
    this.takeoffTools = toolsService.getTakeoffTools();
    this.nonTakeoffTools = toolsService.getNonTakeoffTools();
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

  onStyleChanged(style: Style){
    this.styleChanged.emit(style);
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

  public ngOnInit(): void {
    //setTimeout to circumvent the ExpressionChangedAfterItWasCheckedError
    setTimeout(() => {
      if (this._selectedScaleId === '' && this.scaleSelector) {
        this.scaleSelector.open();
      }
    }, 500)
  }

}
