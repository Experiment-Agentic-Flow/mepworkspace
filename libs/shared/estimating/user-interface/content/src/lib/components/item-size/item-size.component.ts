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
  @Input() isEditable = false;
  @Input() isRequired=false;

  onTouched: any;
  onChange: any;
  selectedSize = null;

  constructor() { }
  
  ngOnChanges(changes: SimpleChanges): void {
    //Called before any other lifecycle hook. Use it to inject dependencies, but avoid any serious work here.
    //Add '${implements OnChanges}' to the class.
    this.onChange?.(this.selectedSize);
  }

  validate(control: AbstractControl<any, any>): ValidationErrors {
    const validationResult = this.isRequired && !this.selectedSize ? { required: true } : null;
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
