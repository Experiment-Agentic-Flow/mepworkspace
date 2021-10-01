import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-drawing-view-toolbar',
  templateUrl: './drawing-view-toolbar.component.html',
  styleUrls: ['./drawing-view-toolbar.component.scss']
})
export class DrawingViewToolbarComponent implements OnInit {

  @Input() canRotate;
  @Input() activeDrawing: any; //Required as input to the mep-drawing-rotation component.
  @Input() disabled = false;

  @Output() rotationChangedEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() toolSelected: EventEmitter<any> = new EventEmitter<any>();

  keybindings = null;
  navigationTools: CanvasCommand[];
  workspaceTools: CanvasCommand[];
  takeoffTools: CanvasCommand[];
  nonTakeoffTools: CanvasCommand[];

  constructor(toolsService: ToolsService) {
    this.navigationTools = toolsService.getNavigationTools();
   }

  ngOnInit(): void {
  }

  onToolSelected($event) {
    this.toolSelected.emit($event);
  }

  onRotationChanged($event) {
    this.rotationChangedEvent.emit($event);
  }
}
