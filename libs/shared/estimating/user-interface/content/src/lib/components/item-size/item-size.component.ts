import { Component, forwardRef, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  ControlValueAccessor,
  FormBuilder,
  FormGroup,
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
export class ItemSizeComponent implements ControlValueAccessor, Validator, OnChanges {
  @Input() availableSizes: string[] = [];
  @Input() isEditable = false;
  @Input() isRequired=false;

  onTouched: any;
  onChange: any;
  selectedSize = null;
  sizeDimensions: string[] = [];
  validationResult;
  sizeForm: FormGroup;

  constructor(private formBuilder: FormBuilder) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isRequired']?.currentValue !== changes['isRequired']?.previousValue) {
      this.onChange?.(this.selectedSize);
    }
  }

  validate(): ValidationErrors {
    const sizeOne = this.sizeDimensions[0];
    const sizeTwo = this.sizeDimensions[1];
    const sizeThree = this.sizeDimensions[2];

    this.validationResult =
      this.isRequired && !this.selectedSize
        ? { required: true }
        : ((sizeTwo || sizeThree) && !sizeOne) || (sizeThree && !sizeTwo)
        ? { sizeFormatError: true }
        : null;

    return this.validationResult;
  }

  writeValue(size: any): void {
    if (Array.isArray(size)) {
      this.sizeDimensions = size;
    } else {
      this.selectedSize = size;
    }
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
  onSizeOneChange(sizeOne: string) {
    this.changeSize(0, sizeOne);
  }

  onSizeOneFocused() {
    this.onTouched?.();
  }
  onSizeTwoChange(sizeTwo: string) {
    this.changeSize(1, sizeTwo);
  }

  onSizeTwoFocused() {
    this.onTouched?.();
  }
  onSizeThreeChange(sizeThree: string) {
    this.changeSize(2, sizeThree);
  }

  onSizeThreeFocused() {
    this.onTouched?.();
  }

  onClearButtonSizeOneClicked() {
    this.changeSize(0, '');
  }

  onClearButtonSizeTwoClicked() {
    this.changeSize(1, '');
  }

  onClearButtonSizeThreeClicked() {
    this.changeSize(2, '');
  }

  ngOnInit(): void {
    this.sizeForm = this.formBuilder.group({
      sizeOne: { value: '', disabled: false },
      sizeTwo: { value: '', disabled: true },
      sizeThree: { value: '', disabled: true },
    });
  }

  setSizeFieldsDisabled() {
    const sizeOneControl = this.sizeForm.controls['sizeOne'];
    const sizeTwoControl = this.sizeForm.controls['sizeTwo'];
    const sizeThreeControl = this.sizeForm.controls['sizeThree'];

    if (!sizeOneControl?.value) {
      sizeTwoControl?.disable();
    } else {
      sizeTwoControl?.enable();
    }
    if (!sizeTwoControl?.value || !sizeOneControl?.value) {
      sizeThreeControl?.disable();
    } else {
      sizeThreeControl?.enable();
    }
  }

  private changeSize(i: number, size: string) {
    this.sizeDimensions = Object.assign([], this.sizeDimensions);
    this.sizeDimensions[i] = size;
    this.onChange?.(this.sizeDimensions);
  }
}
