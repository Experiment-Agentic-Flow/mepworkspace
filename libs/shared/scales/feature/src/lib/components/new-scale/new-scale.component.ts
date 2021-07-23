import { Component, OnInit, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Scales } from '@hcworkspace/data-models/estimate-models';
@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss']
})
export class NewScaleComponent implements OnInit, OnDestroy {
  createScaleForm: FormGroup;
  screenLengths = [{label: 'Inches', name: 'inches'}, {label: 'Centimeters', name: 'centimeters'}];
  drawingLengths = [{label: 'Inches', name: 'inches'}, {label: 'Centimeters', name: 'centimeters'}, {label: 'Feets', name: 'feets'}]
  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();
  @Input() scales: Scales[];

  constructor(public formBuilder: FormBuilder) { }
  
  public get submitDisabled() {
    console.log(this.createScaleForm);
    return (!this.createScaleForm || this.createScaleForm.invalid)
  }
  
  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required],
      screenLength: ['', Validators.required],
      screenLengthUoM: ['', Validators.required],
      drawingLength: ['', Validators.required],
      drawingLengthUoM: ['',Validators.required]
    });
  }

  onCreateScale(){
    console.log(this.scales);
    if(this.createScaleForm.invalid){
      return;
    }
    const ndIndex = this.scales.findIndex((scale) => scale.name === this.createScaleForm.value.name);
    if (ndIndex > -1) {
    }
    // need to send service request and update scale
    this.createScaleSaved.emit(this.createScaleForm.value);
  }
  onClose($event){

    this.createScaleCanceled.emit($event);
  }

  ngOnDestroy(){
    this.createScaleForm.reset();
  }

}
