import { Component, forwardRef, Input, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'mep-item-manufacturer',
  templateUrl: './item-manufacturer.component.html',
  styleUrls: ['./item-manufacturer.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ItemManufacturerComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ItemManufacturerComponent implements ControlValueAccessor {
  @Input() itemManufacturer: string;
  @Input() isEditable = false;
  onTouched: any;
  onChange: any;

  constructor() {}

  onItemManufacturerChange(itemManufacturer: string) {
    this.itemManufacturer = itemManufacturer?.trim();
    this.onChange(this.itemManufacturer);
  }

  onItemManufacturerFocused() {
    this.onTouched();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(itemManufacturer: string): void {
    this.itemManufacturer = itemManufacturer;
  }
}
