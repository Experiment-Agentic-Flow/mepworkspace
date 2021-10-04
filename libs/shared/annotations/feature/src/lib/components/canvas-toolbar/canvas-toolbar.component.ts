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
    //When drawing is changed the previousScaleId will be null so we will use the current scale as previousScale
    // this.previousScaleId = this._selectedScaleId === '' ? scale?.id : this._selectedScaleId;
    // this.previousScale = this.availableScales.find(x => x.id === this.previousScaleId);
    this._selectedScaleId = scale?.id || '';
  }
  @Input() disabled = false;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('scaleSelector', { static: false }) scaleSelector;
  // previousScaleId = "";
  // previousScale: Scale;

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

  // resetPreviousScale(){
  //   this.previousScale = null;
  //   this.previousScaleId = "";
  // }

  public ngOnInit(): void {
    //setTimeout to circumvent the ExpressionChangedAfterItWasCheckedError
    setTimeout(() => {
      if (this._selectedScaleId === '' && this.scaleSelector) {
        this.scaleSelector.open();
      }
    }, 500)
  }

}
