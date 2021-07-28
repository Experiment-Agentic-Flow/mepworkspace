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
        { label: this.transLoco.translate('scalesFeature.newScales.inches'), name: 'Imperial_Inches'}, 
        { label: this.transLoco.translate('scalesFeature.newScales.centimeters'), name: 'Metric_Centimeters'}
      ];
      this.drawingLengths = [ 
        { label: this.transLoco.translate('scalesFeature.newScales.feet'), name: 'Imperial_Feet'}, 
        { label: this.transLoco.translate('scalesFeature.newScales.centimeters'), name: 'Metric_Centimeters'}, {label: this.transLoco.translate('scalesFeature.newScales.meters'), name: 'Metric_Meter'}
      ];
    }
    
  get formControls(): { [key: string]: AbstractControl } {
    return this.createScaleForm.controls;
  }

  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required ],
      screenLength: ['', [ Validators.required, Validators.min(0.001) ]],
      screenLengthUoM: ['', Validators.required ],
      drawingLength: ['', [ Validators.required, Validators.min(0.001) ]],
      drawingLengthUoM: ['', Validators.required ]
    });
  }

  onCreateScale(){
    this.submitted = true
    if(this.createScaleForm.invalid) return;
    this.createScaleSaved.emit(this.createScaleForm.value);
  }

  onClose(){
    this.submitted = false;
    this.createScaleCanceled.emit();
    this.createScaleForm.reset();
  }

}
