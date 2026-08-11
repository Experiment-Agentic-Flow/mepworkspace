import { Component, OnInit, Output, EventEmitter, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NewScaleComponent implements OnInit {
  @Input() createScaleForm: FormGroup;
  @Input() submitted = false;
  scales$: Observable<Scale[]>;
  scaleName: string = '';
  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();

  allDrawingLengths$ = of([
    { label: this.transLoco.translate('scalesFeature.newScales.feet'), name: 'Imperial_Feet' },
    { label: this.transLoco.translate('scalesFeature.newScales.meters'), name: 'Metric_Meter' },
  ]);

  allScreenLengths$ = of([
    { label: this.transLoco.translate('scalesFeature.newScales.inches'), name: 'Imperial_Inches' },
    { label: this.transLoco.translate('scalesFeature.newScales.centimeters'), name: 'Metric_Centimeters' },
  ]);

  screenLengths$ = combineLatest([this.stateService.region$, this.allScreenLengths$]).pipe(
    map(([region, screenLengths]) =>
      region && region !== 'US' && region !== 'CA'
        ? screenLengths.filter((d) => d.label !== this.transLoco.translate('scalesFeature.newScales.inches'))
        : screenLengths
    )
  );

  drawingLengths$ = combineLatest([this.stateService.region$, this.allDrawingLengths$]).pipe(
    map(([region, drawingLengths]) =>
      region && region !== 'US' && region !== 'CA'
        ? drawingLengths.filter((d) => d.label !== this.transLoco.translate('scalesFeature.newScales.feet'))
        : drawingLengths
    )
  );

  constructor(
    public formBuilder: FormBuilder,
    private transLoco: TranslocoService,
    private scalesFacade: ScalesFacade,
    private stateService: StateService
  ) {}

  get formControls(): { [key: string]: AbstractControl } {
    return this.createScaleForm.controls;
  }

  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required],
      screenLength: ['', [Validators.required, Validators.min(0.001)]],
      screenLengthUoM: [null, Validators.required],
      drawingLength: ['', [Validators.required, Validators.min(0.001)]],
      drawingLengthUoM: [null, Validators.required],
    });
    this.scales$ = this.scalesFacade.scales$;
  }

  onCreateScale() {
    this.submitted = true;
    if (this.createScaleForm.invalid) return;
    this.createScaleSaved.emit(this.createScaleForm.value);
  }

  onClose() {
    this.submitted = false;
    this.createScaleCanceled.emit();
  }
}
