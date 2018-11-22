import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import {DomSanitizer} from '@angular/platform-browser';
@Component({
  selector: 'mep-drawing-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.css']
})
export class DrawingListComponent implements OnInit {
//TODO DEPRECATEED: REMOVE THIS COMPONENT BUT SAVE THE SVG CODE
  @Input() drawings: Array<any>;
  @Output() drawingSelectedEvent = new EventEmitter<any>();
  activeDrawing = null;
  popupVisible = false;
  safeUrl = null;
  strokeColor = '';

  constructor(private sanitizer: DomSanitizer) { }

  ngOnInit() {
    this.activeDrawing = this.drawings[0];
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.activeDrawing.src);
  }

  selectDrawing(drawing) {
    this.activeDrawing = drawing;
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.activeDrawing.src);
    this.drawingSelectedEvent.emit(drawing);
  }

  onDrawingChanged(event) {
    // someoneDo add undo/redo to style change
    // let previousValue = event.previousValue;
    // let newValue = event.value;
    this.selectDrawingById(event.value);
  }

  selectDrawingById(drawingId) {
    for (const drawing of this.drawings) {
      if (drawing.id === drawingId) {
        this.selectDrawing(drawing);
      }
    }
  }

  editDrawing() {
    this.popupVisible = true;
  }

  changeColor(color) {
    this.strokeColor = color;
  }

}
