import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  OnDestroy
} from '@angular/core';

import { Observable } from 'rxjs';
import { Scale } from '../../models/scale-model';
import { DrawingsFacade } from '../../+state/drawings.facade';


@Component({
  selector: 'mep-drawing-scale',
  templateUrl: './drawing-scale.component.html',
  styleUrls: ['./drawing-scale.component.css']
})
export class DrawingScaleComponent implements OnInit, OnDestroy {
  @Input() activeDrawing: any;
  @Input() showInstructions: boolean;
  @Input() calculatedScale: Scale;
  scales$: Observable<Scale[]>;
  @Output() scaleChangedEvent = new EventEmitter<Scale>();
  @Output() calibrateScaleEvent = new EventEmitter<any>();
  @Output() cancelCalibrateScaleEvent = new EventEmitter<any>();
  @Output() calibrateKnownLengthChangedEvent = new EventEmitter<any>();


  customScale: false;
  unitOfMeasure: any;
  scaleSub: any;
  activeScale: Scale;
  calibrationStarted = false;

  knownLength= {
    value: 0,
    uom: {
      id : '57868145abcf3357ba547073',
      name : 'Feet',
      abbreviation : 'ft',
      isMetric : false
    }
  };


  constructor(private drawingsFacade: DrawingsFacade) {
    this.scales$ = drawingsFacade.allDrawingScales$;
  }

  ngOnInit() {
    this.drawingsFacade.loadAllScales();
    this.activeScale = this.activeDrawing.scale;

    this.scaleSub = this.drawingsFacade.selectedScale$.subscribe(
      selectedScale => {
        if(selectedScale){
         this.activeScale = selectedScale;
       }
     }
    );

    this.unitOfMeasure = [
<<<<<<< HEAD
      // {
      //   id : '5786b056abcf3357ba547080',
      //   name : 'Inches',
      //   abbreviation : 'In',
      //   isMetric : false
      // },
      // {
      //   id : '5786b056abcf3357ba547076',
      //   name : 'Millimeters',
      //   abbreviation : 'mm',
      //   isMetric : true
      // },
      // {
      //   id : '5786b03dabcf3357ba547075',
      //   name : 'Centimeters',
      //   abbreviation : 'cm',
      //   isMetric : true
      // },
=======
>>>>>>> HON-546
      {
        id : '57868145abcf3357ba547073',
        name : 'Feet',
        abbreviation : 'ft',
        isMetric : false
      },
      {
        id : '5786afa0abcf3357ba547074',
        name : 'Meters',
        abbreviation : 'm',
        isMetric : true
      }

    ];


    //hack to make a unit test work, not sure if still needed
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
    this.drawingsFacade.selectDrawingScale(event.value);
  }

  onUomChanged(event) {
    this.knownLength.uom = event.selectedItem;
  }

  setScale() {
    //active scale is set by redux when scale drop down is changed, setScale just emits that value to the parent container (takeoff)
    if(this.activeScale){
      this.scaleChangedEvent.emit(this.activeScale);
    }
  }

  calibrateScale() {
    if (this.knownLength.value > 0){
      this.calibrateScaleEvent.emit(this.knownLength);
      this.calibrationStarted = true;
    }
  }

  cancelCalibrate() {
    this.cancelCalibrateScaleEvent.emit();
    this.calibrationStarted = false;
    this.calculatedScale = null;
  }

  calibrationValuesChanged(){
    if(this.calibrationStarted && this.knownLength.value > 0)
      this.calibrateKnownLengthChangedEvent.emit(this.knownLength);
  }

  setCalibratedScale() {
    if(this.calculatedScale){
      this.scaleChangedEvent.emit(this.calculatedScale);
      this.cancelCalibrate();
    }
  }

  ngOnDestroy() {
    this.scaleSub.unsubscribe();
  }
}
