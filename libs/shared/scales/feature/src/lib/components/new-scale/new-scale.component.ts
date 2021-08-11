import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss']
})
export class NewScaleComponent implements OnInit {
  @Input() createScaleForm: FormGroup;
  screenLengths = [];
  drawingLengths = [];
  @Input() submitted = false;
  scales$: Observable<Scale[]>;
  scaleName: string = '';
  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();

  constructor( 
    public formBuilder: FormBuilder, 
    private transLoco: TranslocoService, 
    private scalesFacade: ScalesFacade )
    {
      this.screenLengths = [
        { label: this.transLoco.translate('scalesFeature.newScales.inches'), name: 'Imperial_Inches' },
        { label: this.transLoco.translate('scalesFeature.newScales.centimeters'), name: 'Metric_Centimeters' }
      ];
      this.drawingLengths = [
        { label: this.transLoco.translate('scalesFeature.newScales.feet'), name: 'Imperial_Feet' },
        { label: this.transLoco.translate('scalesFeature.newScales.centimeters'), name: 'Metric_Centimeters'}, {label: this.transLoco.translate('scalesFeature.newScales.meters'), name: 'Metric_Meter' }
      ];
    }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createScaleForm.controls;
  }

  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required ],
      screenLength: ['', [Validators.required, Validators.min(0.001)]],
      screenLengthUoM: [null, Validators.required ],
      drawingLength: ['', [Validators.required, Validators.min(0.001)]],
      drawingLengthUoM: [null, Validators.required ]
    });
    this.scales$ = this.scalesFacade.scales$;
  }

  onCreateScale(){
    this.submitted = true;
    if (this.createScaleForm.invalid) return;
    this.createScaleSaved.emit(this.createScaleForm.value);
  }

  onClose(){
    this.submitted = false;
    this.createScaleCanceled.emit();
  }
}
