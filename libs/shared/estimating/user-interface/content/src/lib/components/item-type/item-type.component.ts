import { Component, forwardRef, Input, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'mep-item-type',
  templateUrl: './item-type.component.html',
  styleUrls: ['./item-type.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ItemTypeComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ItemTypeComponent implements ControlValueAccessor {
  @Input() itemType: string;
  @Input() isEditable = false;
  onTouched: any;
  onChange: any;

  constructor() {}

  onItemTypeChange(itemType: string) {
    this.itemType = itemType?.trim();
    this.onChange(this.itemType);
  }

  onItemTypeFocused() {
    this.onTouched();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(itemType: string): void {
    this.itemType = itemType;
  }
}
