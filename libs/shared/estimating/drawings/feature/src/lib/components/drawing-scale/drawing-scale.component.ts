import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  OnChanges,
  SimpleChange,
  ViewChild,
} from '@angular/core';

import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { TranslocoService } from '@ngneat/transloco';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-drawing-scale',
  templateUrl: './drawing-scale.component.html',
  styleUrls: ['./drawing-scale.component.scss'],
})
export class DrawingScaleComponent implements OnInit, OnDestroy, OnChanges {
  private _activeDrawing: any;

  @Input() set activeDrawing(value: any) {
    this._activeDrawing = value;
    this.drawingsFacade.loadAllScales();
  }

  get activeDrawing(): any {
    return this._activeDrawing;
  }

  @Input() showInstructions: boolean;
  @Input() calculatedScale: Scale;
  scales$: Observable<Scale[]>;
  //allDrawingScales$: Observable<any>;

  @Output() scaleChangedEvent = new EventEmitter<Scale>();
  @Output() calibrateScaleEvent = new EventEmitter<any>();
  @Output() cancelCalibrateScaleEvent = new EventEmitter<any>();
  @Output() calibrateKnownLengthChangedEvent = new EventEmitter<any>();
  @Output() cancelEditActiveScale = new EventEmitter<any>();
  suggestedScale$: Observable<Scale>;
  suggestedScale: Scale;
  customScale = false;
  ignorePrevious = true;
  unitOfMeasure: any;
  scaleSub: any;
  suggestedSub: any;
  activeScale: Scale;
  selectedScale: Scale;
  calibrationStarted = false;
  @ViewChild('scaleSelectBox', { static: true }) scaleSelectBox;
  @ViewChild('unitOfMeasureSelectBox', { static: true }) unitOfMeasureSelectBox;
  knownLengthId: string;
  alive = true;

  knownLength = {
    value: 0,
    uom: {
      id: '57868145abcf3357ba547073',
      name: 'Feet',
      abbreviation: 'ft',
      isMetric: false,
    },
  };

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private translocoService: TranslocoService
  ) {
    this.scales$ = drawingsFacade.allScales$;
    this.suggestedScale$ = drawingsFacade.suggestedScale$;
  }

  ngOnInit() {
    this.streamSelectedEstimateMeasurementSystem();

    this.scaleSub = this.drawingsFacade.selectedScale$.subscribe((selectedScale) => {
      if (selectedScale) {
        this.selectedScale = selectedScale;
      }
    });

    this.suggestedSub = this.drawingsFacade.suggestedScale$.subscribe((suggestedScale) => {
      if (suggestedScale) {
        this.suggestedScale = suggestedScale;
      }
    });

    this.unitOfMeasure = [
      {
        id: '57868145abcf3357ba547073',
        name: this.translocoService.translate('takeoff.drawingScale.feet'),
        abbreviation: 'ft',
        isMetric: false,
      },
      {
        id: '5786afa0abcf3357ba547074',
        name: this.translocoService.translate('takeoff.drawingScale.meters'),
        abbreviation: 'm',
        isMetric: true,
      },
    ];
  }

  streamSelectedEstimateMeasurementSystem() {
    this.estimatesFacade.isSelectedEstimateImperial$.pipe(takeWhile(() => this.alive)).subscribe((x) => {
      if (x) {
        this.knownLengthId = '57868145abcf3357ba547073';
      } else {
        this.knownLengthId = '5786afa0abcf3357ba547074';
      }
    });
  }

  ngOnChanges(changes: { [propKey: string]: SimpleChange }) {
    for (const propName in changes) {
      if (changes.hasOwnProperty(propName)) {
        const changedProp = changes[propName];

        if (propName === 'calculatedScale' && !changedProp.isFirstChange()) {
          if (changedProp.currentValue !== null)
            this.drawingsFacade.setCalibratedDrawingScale(changedProp.currentValue);
        }
      }
    }
  }

  onPreviousDrawingScaleChanged(event) {
    if (event.value.id) this.drawingsFacade.selectDrawingScale(event.value.id);
  }

  onScaleChanged(event) {
    if (event.value !== '') {
      this.drawingsFacade.selectDrawingScale(event.value);
    }
  }

  onUomChanged(event) {
    this.knownLength.uom = event.selectedItem;
    if (this.calibrationStarted) {
      this.calibrationValuesChanged();
    } else {
      this.calibrateScale();
    }
  }

  setScale() {
    //active scale is set by redux when scale drop down is changed, setScale just emits that value to the parent container (takeoff)
    if (this.selectedScale) {
      this.drawingsFacade.editDrawingScale(this.activeDrawing.id, this.selectedScale, this.activeDrawing.scaleId);
      this.scaleChangedEvent.emit(this.selectedScale);
    }
  }

  calibrateScale() {
    //if (this.knownLength.value > 0) {
    this.calibrateScaleEvent.emit(this.knownLength);
    this.calibrationStarted = true;
    //}
  }

  cancelCalibrate() {
    this.cancelCalibrateScaleEvent.emit();
    this.calibrationStarted = false;
    this.calculatedScale = null;
  }

  cancelEditScale() {
    this.cancelEditActiveScale.emit();
  }

  calibrationValuesChanged() {
    if (this.calibrationStarted && this.knownLength.value > 0)
      this.calibrateKnownLengthChangedEvent.emit(this.knownLength);
  }

  setCalibratedScale() {
    if (this.calculatedScale) {
      if (this.calculatedScale.drawingUoM.isMetric) {
        this.calculatedScale.name =
          (this.calculatedScale.screenLength / 1.0).toFixed(2) +
          'cm = ' +
          (this.calculatedScale.drawingLength / 1.0).toFixed(2) +
          'm';
      } else if (!this.calculatedScale.drawingUoM.isMetric) {
        this.calculatedScale.name =
          (this.calculatedScale.screenLength / this.calculatedScale.drawingLength).toFixed(2) + '" = 1\'';
      }

      this.calculatedScale.id = Guid.create().toString();
      this.calculatedScale.drawingId = this.activeDrawing.id;
      this.calculatedScale.scaleType = ScaleType.Calibrated;
      this.drawingsFacade.saveCalibratedDrawingScale(this.calculatedScale);
      this.drawingsFacade.editDrawingScale(this.activeDrawing.id, this.calculatedScale, this.activeDrawing.scaleId);
      this.scaleChangedEvent.emit(this.calculatedScale);
      this.cancelCalibrate();
    }
  }

  setSuggestedScale() {
    if (this.suggestedScale && this.suggestedScale.name) {
      this.drawingsFacade.editDrawingScale(this.activeDrawing.id, this.suggestedScale, this.activeDrawing.scaleId);
      this.scaleChangedEvent.emit(this.suggestedScale);
      this.cancelCalibrate();
    }
  }

  cancelScale() {
    if (!this.customScale) {
      this.scaleSelectBox.instance.reset();
    }

    if (this.customScale) {
      this.unitOfMeasureSelectBox.instance.reset();
      this.knownLength.value = 0;
    }
    this.customScale = false;
  }

  ngOnDestroy() {
    this.alive = false;
    if (this.scaleSub) {
      this.scaleSub.unsubscribe();
    }
    if (this.suggestedSub) {
      this.suggestedSub.unsubscribe();
    }
  }
}
