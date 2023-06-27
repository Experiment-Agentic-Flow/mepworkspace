import { Component, forwardRef, Input } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';

@Component({
  selector: 'mep-item-description',
  templateUrl: './item-description.component.html',
  styleUrls: ['./item-description.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ItemDescriptionComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: ItemDescriptionComponent,
      multi: true,
    },
  ],
})
export class ItemDescriptionComponent implements ControlValueAccessor, Validator {
  @Input() description: string;
  @Input() isEditable = false;
  @Input() isMultiLine = false;
  @Input() isRequired = false;
  @Input() isLineItemDescriptionUniqueError = false;

  validationErrorState;
  onTouched: any;
  onChange: any;

  constructor() {}

  onDescriptionChange(description: string) {
    this.description = description?.trim(); 
    this.onChange?.(this.description);
  }

  onDescriptionFocused() {
    this.onTouched?.();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  validate(control: AbstractControl<any, any>): ValidationErrors {
    this.validationErrorState = control.dirty && !control.value ? { required: true } : null;
    return this.validationErrorState;
  }

  writeValue(description: string): void {
    this.description = description;
  }
}
