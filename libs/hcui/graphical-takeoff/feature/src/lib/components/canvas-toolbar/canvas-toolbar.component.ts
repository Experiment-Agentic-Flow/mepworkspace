import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/data-models/estimate-models';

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

  @Input() tools: Array<CanvasCommand> = [];
  @Input() activeDrawing: any;
  @Input() availableScales: any[];
  @Input() isScaleSelectorDisabled = false;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() calibrateDrawingButtonText: string;
  @Input() canRotate  = true;
  @Input() set selectedScale(scale: any) {
    this._selectedScaleId = scale?.id || '';
  }

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() calibrateClickedEvent: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('scaleSelector', { static: false }) scaleSelector;

  constructor() { }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }

  onScaleChanged($event) {
    this.scaleChanged.emit($event);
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
