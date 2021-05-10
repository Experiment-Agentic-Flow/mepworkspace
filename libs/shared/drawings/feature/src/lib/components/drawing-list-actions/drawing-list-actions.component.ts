import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-drawing-list-actions',
  templateUrl: './drawing-list-actions.component.html',
  styleUrls: ['./drawing-list-actions.component.scss']
})
export class DrawingListActionsComponent implements OnInit {

  scaleValue: string;
  @Output() cancelDrawingListPanel = new EventEmitter<boolean>();
  
  constructor() { }

  ngOnInit(): void {
  }

  closeActionPanel(){
    this.cancelDrawingListPanel.emit(false);
  }

}
