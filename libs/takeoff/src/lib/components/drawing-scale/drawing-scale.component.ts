import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';

@Component({
  selector: 'mep-drawing-scale',
  templateUrl: './drawing-scale.component.html',
  styleUrls: ['./drawing-scale.component.css']
})
export class DrawingScaleComponent implements OnInit {
  @Input() activeDrawing: any;
  @Input() scales: any;
  @Output() scaleChangedEvent = new EventEmitter<any>();

  @ViewChild('scaleSelectBox') scaleSelectBox;
  constructor() { }

  ngOnInit() {
    if (this.scales === undefined) {
      this.scales = [
        {
          id: 'scale1',
          name: '1\' = 10 feet',
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          },
          order: 200
        }
      ];
    }

    if (this.activeDrawing === undefined || this.activeDrawing === null) {
      this.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
        scale:
        {
          id: 'scale1',
          name: '1\' = 10 feet',
          screenLength: 1.0,
          scaleType: 'Engineering',
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false
          },
          order: 200
        }
      }
    }
  }

  onScaleChanged() {
    // someoneDo add undo/redo to style change
    // let previousValue = event.previousValue;
    // let newValue = event.value;
    this.setScaleById(this.scaleSelectBox.value);
  }

  setScaleById(scaleId) {
    for (const scale of this.scales) {
      if (scale.id === scaleId) {
        this.scaleChangedEvent.emit(scale);
      }
    }
  }

}
