import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input, OnChanges,
  OnInit,
  Output, SimpleChanges,
  ViewChild
} from '@angular/core';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/data-models/estimate-models';
import { Scale } from '@hcworkspace/hcui/drawings/data-access';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CanvasToolbarComponent implements OnInit, OnChanges {
  _selectedScaleId: string = '';
  keybindings = null;
  TOOL_CATEGORY = TOOL_CATEGORY;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;

  @Input() tools: Array<CanvasCommand> = [];
  @Input() activeDrawing: any;
  @Input() availableScales: Scale[];
  @Input() isRunActive: boolean;
  @Input() isScaleSet: boolean = false;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() calibrateDrawingButtonText: string;
  @Input() canRotate  = true;
  @Input() set selectedScale(scale: Scale) {
    this._selectedScaleId = scale?.id || '';
  }

  @Output() scaleChanged: EventEmitter<Scale> = new EventEmitter<Scale>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('scaleSelector') scaleSelector;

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
  ngOnInit() { }

  public ngOnChanges(changes: SimpleChanges): void {
    if (!this.isScaleSet && this.scaleSelector) {
      this.scaleSelector.open();
    }
  }
}
