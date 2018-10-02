import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-drawing-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.css']
})
export class DrawingListComponent implements OnInit {

  @Input() drawings: Array<any>;
  @Output() drawingSelectedEvent = new EventEmitter<any>();
  activeDrawing = null;

  constructor() { }

  ngOnInit() {
    this.activeDrawing = this.drawings[0];
  }

  selectDrawing(drawing) {
    this.activeDrawing = drawing;
    this.drawingSelectedEvent.emit(drawing);
  }

}
