import { Component, Input } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';

@Component({
  selector: 'mep-hvac-dimensions-row',
  templateUrl: './hvac-takeoff-dimensions-row.component.html',
  styleUrls: ['./hvac-takeoff-dimensions-row.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: HvacTakeoffDimensionsRowComponent
    },
    {
      provide: NG_VALIDATORS,
      multi: true,
      useExisting: HvacTakeoffDimensionsRowComponent
    }
  ]
})
export class HvacTakeoffDimensionsRowComponent implements ControlValueAccessor, Validator {
  @Input() label1: string;
  @Input() label2: string;
  @Input() dimension1Min: number;
  @Input() dimension2Min: number;
  @Input() dimension1Max: number;
  @Input() dimension2Max: number;

  dimension1?: number;
  dimension2?: number;
  onChange = (dimension) => { };

  onTouched = () => { };

  touched = false;
  disabled = false;

  constructor() {
  }

  validate(control: AbstractControl<any, any>): ValidationErrors {
    const value = control.value;
  
    const errorsMap = new Map();

    //invalidate the form if default value is invalid
    if (value < 1 && control.touched === false){
      errorsMap["default"] = null
    }
    else {
      if (this.dimension1 < this.dimension1Min || this.dimension1 > this.dimension1Max) {
        errorsMap['validationMessage1'] =  `${this.label1} must be between ${this.dimension1Min} and ${this.dimension1Max}`
      }

      if (this.dimension2 < this.dimension2Min || this.dimension2 > this.dimension2Max) {
        errorsMap['validationMessage2'] =  `${this.label2} must be between ${this.dimension2Min} and ${this.dimension2Max}` 
      }  
    }
    return errorsMap;
  }

  dimension1Changed(e) {
    this.markAsTouched();
    this.dimension1 = e.value;
    this.onChange({label: this.label1, value: this.dimension1});
  }

  dimension2Changed(e) {
    this.markAsTouched();
    this.dimension2 = e.value;
    this.onChange({label: this.label2, value: this.dimension2});
  }

  writeValue(dimension?: number): void {
    this.dimension1 = dimension;
  }

  registerOnChange(onChange: any): void {
    this.onChange = onChange;
  }

  registerOnTouched(onTouched: any) {
    this.onTouched = onTouched;
  }

  setDisabledState(disabled: boolean) {
    this.disabled = disabled;
  }

  markAsTouched() {
    if (!this.touched) {
      this.onTouched();
      this.touched = true;
    }
  }
}
