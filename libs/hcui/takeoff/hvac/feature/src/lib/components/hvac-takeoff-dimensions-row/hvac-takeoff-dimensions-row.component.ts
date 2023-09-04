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
    if (value <= 0) {
      return {
        validationMessage: value + " Value must be greater than 0"
      };
    }
  }


  dimension1Changed(e) {
    this.markAsTouched();
    this.dimension1 = e.value;
    this.onChange(this.dimension1);
  }

  dimension2Changed(e) {
    this.markAsTouched();
    this.dimension2 = e.value;
    this.onChange(this.dimension2);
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
