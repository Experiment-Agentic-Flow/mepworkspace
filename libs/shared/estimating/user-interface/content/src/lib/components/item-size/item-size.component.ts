import { Component, forwardRef, Input, SimpleChanges } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';

@Component({
  selector: 'mep-item-size',
  templateUrl: './item-size.component.html',
  styleUrls: ['./item-size.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ItemSizeComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: ItemSizeComponent,
      multi: true,
    },
  ],
})
export class ItemSizeComponent implements ControlValueAccessor, Validator {
  @Input() sizes: string[] = [];

  onTouched: any;
  onChange: any;
  selectedSize = null;

  constructor() {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['sizes']) {
      this.selectedSize = undefined;
      if (this.onChange) {
        this.onChange(this.selectedSize);
      }
    }
  }

  validate(control: AbstractControl<any, any>): ValidationErrors {
    const validationResult = this.sizes.length > 1 && !this.selectedSize ? { required: true } : null;
    return validationResult;
  }

  writeValue(size: string): void {
    this.selectedSize = size;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  onSizeSelectionChanged(size) {
    this.selectedSize = size;
    this.onChange(this.selectedSize);
  }

  onSizeSelectionFocused() {
    this.onTouched();
  }
}
