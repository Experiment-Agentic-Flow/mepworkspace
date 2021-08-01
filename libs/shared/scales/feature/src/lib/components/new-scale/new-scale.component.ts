import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss']
})
export class NewScaleComponent implements OnInit {
  @Input() createScaleForm: FormGroup;
  screenLengths = [];
  drawingLengths = [];
  @Input() submitted:boolean = false;

  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();


  constructor( public formBuilder: FormBuilder, private transLoco: TranslocoService )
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
  }

  onCreateScale(){
    this.submitted = true;
    const errors: NodeListOf<HTMLElement> = document.querySelectorAll('.theme-input-error-message');
    if(errors.length) {
      for(let i = 1;i < errors.length; i++){
        errors[i].style.display = 'none'
      }
      errors[0].style.display = 'block'
    }

    if (this.createScaleForm.invalid) return;
    this.createScaleSaved.emit(this.createScaleForm.value);
  }

  onClose(){
    this.submitted = false;
    this.createScaleCanceled.emit();
  }

  get scaleNameErrors() {
    return this.submitted
        && this.formControls.name.errors
    ? this.formControls.name.errors : null;

  }

  get screenLengthErrors(){
    return this.submitted
    && this.formControls.screenLength.errors
        ? this.formControls.screenLength.errors : null;
  }

  get screenLengthUnitErrors(){
    return this.submitted
    && this.formControls.screenLengthUoM.errors
        ? this.formControls.screenLengthUoM.errors : null;
  }

  get drawingLengthErrors(){
    return this.submitted
    && this.formControls.drawingLength.errors
        ? this.formControls.drawingLength.errors : null;
  }

  get drawingLengthUnitErrors(){
    return this.submitted
    && this.formControls.drawingLengthUoM.errors
        ? this.formControls.drawingLengthUoM.errors : null;
  }
}
