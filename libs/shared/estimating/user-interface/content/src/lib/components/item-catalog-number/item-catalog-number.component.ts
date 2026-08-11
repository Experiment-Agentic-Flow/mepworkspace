import { Component, forwardRef, Input, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'mep-item-catalog-number',
  templateUrl: './item-catalog-number.component.html',
  styleUrls: ['./item-catalog-number.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ItemCatalogNumberComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ItemCatalogNumberComponent implements ControlValueAccessor {
  @Input() catalogNumber: string;
  @Input() isEditable = false;
  onTouched: any;
  onChange: any;

  constructor() {}

  onCatalogNumberChange(catalogNumber: string) {
    this.catalogNumber = catalogNumber?.trim();
    this.onChange(this.catalogNumber);
  }

  onCatalogNumberFocused() {
    this.onTouched();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(catalogNumber: string): void {
    this.catalogNumber = catalogNumber;
  }
}
