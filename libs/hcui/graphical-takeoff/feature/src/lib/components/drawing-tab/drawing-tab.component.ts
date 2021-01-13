import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit {

  @Input() drawings: any[] = [];
  @Input() allScales: any[] = [];
  @Output() selectedDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() selectedDrawing: any;

  selectedDrawingId$; 
  
  constructor() {    
  }

  ngOnInit() {
  }

  getScaleStringById(scaleId) {
    let foundScale = this.allScales.find(x => x.id == scaleId);
    if(foundScale) {
      return foundScale.name;
    }
    return "No Scale";
  }

  ngOnDestroy() {   
  }

  onSelectedDrawingChanged($event) {
    this.selectedDrawingChanged.emit($event);
  }

}
