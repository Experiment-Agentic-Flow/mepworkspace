import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, TOOL_CATEGORY } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss']
})
export class CanvasToolbarComponent implements OnInit {
  tools: Array<CanvasCommand>;
  keybindings = null;
  TOOL_CATEGORY = TOOL_CATEGORY;
  activeCommand: CanvasCommand = null;
  activeCommandId: string = null;

  @Input() activeDrawing: any;
  @Input() scales: any;
  @Input() isRunActive: boolean;
  @Input() scaleDropDownPlaceholderText: string;
  @Input() canRotate: boolean;

  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();

  constructor(private toolsService: ToolsService) {
    this.tools = this.toolsService.getTools('pro', false);
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }

  onScaleChanged($event) {
    this.scaleChanged.emit($event);
  }
  ngOnInit() {
  }

}
