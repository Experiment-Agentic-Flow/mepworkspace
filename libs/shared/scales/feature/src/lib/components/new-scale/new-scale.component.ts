import { Component, OnInit, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ToastService } from '@hcworkspace/utils-common';
@Component({
  selector: 'mep-new-scale',
  templateUrl: './new-scale.component.html',
  styleUrls: ['./new-scale.component.scss']
})
export class NewScaleComponent implements OnInit, OnDestroy {
  createScaleForm: FormGroup;
  screenLengths = [{label: 'Inches', name: 'inches'}, {label: 'Centimeters', name: 'centimeters'}];
  drawingLengths = [{label: 'Feets', name: 'feets'}, {label: 'Centimeters', name: 'centimeters'}, {label: 'Meters', name: 'meters'}]
  submitted:boolean = false;
  units: string = "Units";
  @Output() createScaleCanceled: EventEmitter<any> = new EventEmitter();
  @Output() createScaleSaved: EventEmitter<any> = new EventEmitter();

  get f(): { [key: string]: AbstractControl } {
    return this.createScaleForm.controls;
  }
  
  constructor(
    public formBuilder: FormBuilder,
    private toastService: ToastService) { }

  ngOnInit(): void {
    this.createScaleForm = this.formBuilder.group({
      name: ['', Validators.required],
      screenLength: ['', [Validators.required, Validators.min(0.001)]],
      screenLengthUoM: ['',[Validators.required]],
      drawingLength: ['', [Validators.required, Validators.min(0.001)]],
      drawingLengthUoM: ['',[Validators.required, Validators.minLength(1)]]
    });
  }

  onCreateScale(){
    this.submitted = true
    if(this.createScaleForm.invalid){
      return;
    }
    this.createScaleSaved.emit(this.createScaleForm.value);
    // need to send service request and update scale
  }
  onClose($event){
    this.submitted = false;
    this.createScaleCanceled.emit($event);
    this.createScaleForm.reset();
  }

  ngOnDestroy(){
  }

}
