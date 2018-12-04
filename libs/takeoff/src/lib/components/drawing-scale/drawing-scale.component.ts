import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy
} from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { Observable } from 'rxjs';
import { Scale } from '@hcworkspace/drawings';

@Component({
  selector: 'mep-drawing-scale',
  templateUrl: './drawing-scale.component.html',
  styleUrls: ['./drawing-scale.component.css']
})
export class DrawingScaleComponent implements OnInit, OnDestroy {
  @Input() activeDrawing: any;
  //@Input() scales: any;
  scales$: Observable<Scale[]>;
  @Output() scaleChangedEvent = new EventEmitter<any>();
  @Output() calibrateScaleEvent = new EventEmitter<any>();

  customScale: false;
  unitOfMeasure: any;
  scaleSub: any;
  activeScale: Scale;

  knownLength= {
    length: 0,
    uom: {
      id: '5786b056abcf3357ba547080',
      name: 'Inches',
      abbreviation: 'In',
      isMetric: false
    }
  };


  constructor(private drawingsFacade: DrawingsFacade) {
    this.scales$ = drawingsFacade.allDrawingScales$;
  }

  ngOnInit() {
    this.drawingsFacade.loadAllScales();

    this.scaleSub = this.drawingsFacade.selectedScale$.subscribe(
      selectedScale => {
        if(selectedScale){
         this.activeScale = selectedScale;
       }
     }
    );

    this.unitOfMeasure = [
      {
        id : '5786b056abcf3357ba547080',
        name : 'Inches',
        abbreviation : 'In',
        isMetric : false
      },
      {
        id : '5786b056abcf3357ba547076',
        name : 'Milimeters',
        abbreviation : 'mm',
        isMetric : true
      },
      {
        id : '5786b03dabcf3357ba547075',
        name : 'Centimeters',
        abbreviation : 'cm',
        isMetric : true
      },
      {
        id : '5786afa0abcf3357ba547074',
        name : 'Meters',
        abbreviation : 'm',
        isMetric : true
      },
      {
        id : '57868145abcf3357ba547073',
        name : 'Feet',
        abbreviation : 'ft',
        isMetric : false
      }
    ];



    if (this.activeDrawing === undefined || this.activeDrawing === null) {
      this.activeDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        src: '../../assets/testDrawings/Topkapi_Palace_plan.svg',
        scale: {
          id: 'scale1',
          name: '1 = 10 feet',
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
      };
    }
  }


  onScaleChanged(event) {
    // someoneDo add undo/redo to style change
    // let previousValue = event.previousValue;
    // let newValue = event.value;
    // this.setScaleById(this.scaleSelectBox.value);
    this.drawingsFacade.selectDrawingScale(event.value);
  }

  setScale() {
    if(this.activeScale){
      this.scaleChangedEvent.emit(this.activeScale);
    }
    // for (const scale of this.scales$) {
    //   if (scale.id === scaleId) {
    //     this.scaleChangedEvent.emit(scale);
    //   }
    // }
  }

  calibrateScale() {
    if (this.knownLength.length > 0)
      this.calibrateScaleEvent.emit(this.knownLength);
  }

  ngOnDestroy() {
    this.scaleSub.unsubscribe();
  }
}
