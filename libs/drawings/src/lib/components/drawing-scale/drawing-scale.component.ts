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
  allDrawingScales$: Observable<any[]>;
  @Output() scaleChangedEvent = new EventEmitter<Scale>();
  @Output() calibrateScaleEvent = new EventEmitter<any>();
  @Output() cancelCalibrateScaleEvent = new EventEmitter();
  @Output() calibrateKnownLengthChangedEvent = new EventEmitter<any>();


  customScale = false;
  ignorePrevious = false;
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
    this.scales$ = drawingsFacade.allScales$;
    this.allDrawingScales$ = drawingsFacade.allDrawingScales$;
  }

  ngOnInit() {
    this.drawingsFacade.loadAllScales();
    this.activeScale = this.activeDrawing && this.activeDrawing.scale ? this.activeDrawing.scale : null;

    this.scaleSub = this.drawingsFacade.selectedScale$.subscribe(
      selectedScale => {
        if(selectedScale){
         this.activeScale = selectedScale;
       }
     }
    );

    this.unitOfMeasure = [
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
  }

  onPreviousDrawingScaleChanged(event) {
    if(event.value.id)
      this.drawingsFacade.selectDrawingScale(event.value.id);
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
      this.calculatedScale.name = 'Custom';
      this.scaleChangedEvent.emit(this.calculatedScale);
      this.cancelCalibrate();
    }
  }

  ngOnDestroy() {
    if(this.scaleSub) { this.scaleSub.unsubscribe(); }
  }
}
