import { Component, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'mep-hvac-dimension',
  templateUrl: './hvac-takeoff-dimension.component.html',
  styleUrls: ['./hvac-takeoff-dimension.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi:true,
      useExisting: HvacTakeoffDimensionComponent
    }
  ]
})
export class HvacTakeoffDimensionComponent implements ControlValueAccessor {
  @Input() label: string;

  dimension?: number;
  onChange = (dimension) => {};

  onTouched = () => {};

  touched = false;
  disabled = false;

  constructor( ) { 
  }

  valueChanged(e){
    this.markAsTouched();
    this.dimension = e;
    this.onChange(this.dimension);
  }

  writeValue(dimension?: number): void {
   this.dimension = dimension;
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
