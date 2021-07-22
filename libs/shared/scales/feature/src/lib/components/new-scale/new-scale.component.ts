import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss']
})
export class NewScaleComponent implements OnInit {
  createScaleForm: FormGroup;
  screenLengths = [{label: 'Inches', name: 'inches'}, {label: 'Centimeters', name: 'centimeters'}];
  drawingLengths = [{label: 'Inches', name: 'inches'}, {label: 'Centimeters', name: 'centimeters'}, {label: 'Feets', name: 'feets'}]
  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();
  constructor(public formBuilder: FormBuilder) { }
  
  public get submitDisabled() {
    return (!this.createScaleForm || this.createScaleForm.invalid)
  }
  
  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required],
      screenLength: ['', Validators.required],
      screenLengthUnits: ['', Validators.required],
      drawingLength: ['', Validators.required],
      drawingLengthUnits: ['',Validators.required]
    });
  }

  onCreateScale($event){
    if(this.createScaleForm.invalid){
      return;
    }
    // need to send service request and update scale
    console.log(this.createScaleForm.value);
    this.createScaleSaved.emit($event)
  }
  onClose($event){
    this.createScaleCanceled.emit($event)
  }

}
