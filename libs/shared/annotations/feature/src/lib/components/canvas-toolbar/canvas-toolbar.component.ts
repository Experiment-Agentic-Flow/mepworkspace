import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/shared/drawings/data-access';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss']
})
export class CanvasToolbarComponent implements OnInit {
  @ViewChild('scaleSelector', { static: false }) scaleSelector;
  _selectedScaleId: string = '';
  keybindings = null;
  TOOL_CATEGORY = TOOL_CATEGORY;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;

  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() availableScales: Scale[];
  @Input() isScaleSelectorDisabled = false;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() calibrateDrawingButtonText: string;
  @Input() canRotate;
  @Input() set selectedScale(scale: any) {
    this._selectedScaleId = scale?.id || '';
  }
  @Input() disabled = false;
  @Input() isAutoCountResultsEnabled: boolean;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  navigationTools: CanvasCommand[];
  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];

  constructor(toolsService: ToolsService) {
    this.navigationTools = toolsService.getNavigationTools();
    this.workspaceTools = toolsService.getWorkspaceTools();
    this.takeoffTools = toolsService.getTakeoffTools();
    this.nonTakeoffTools = toolsService.getNonTakeoffTools();
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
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

  public ngOnInit(): void {
    //setTimeout to circumvent the ExpressionChangedAfterItWasCheckedError
    setTimeout(() => {
      if (this._selectedScaleId === '' && this.scaleSelector) {
        this.scaleSelector.open();
      }
    }, 500)
  }
}
