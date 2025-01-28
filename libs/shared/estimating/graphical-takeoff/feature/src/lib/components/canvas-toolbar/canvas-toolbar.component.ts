import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Component({
  selector: 'mep-canvas-toolbar',
  templateUrl: './canvas-toolbar.component.html',
  styleUrls: ['./canvas-toolbar.component.scss'],
})
export class CanvasToolbarComponent implements OnInit {
  @Input() tools: CanvasCommand[];
  @Input() readOnly: boolean;
  @Input() stackVertical: boolean;

  @Output() toolSelectedEvent = new EventEmitter<CanvasCommand>();
  orientationClass = 'btn-group';

  ngOnInit() {
    this.orientationClass = this.stackVertical ? 'btn-group-vertical' : 'btn-group';
  }

  activateTool(tool: CanvasCommand) {
    const activeTool = Object.assign({}, tool);
    this.toolSelectedEvent.emit(activeTool);
    document.getElementById(tool.id)?.blur();
  }
}
