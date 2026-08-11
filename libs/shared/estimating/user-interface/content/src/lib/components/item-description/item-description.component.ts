import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  forwardRef,
  Input,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';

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
  imports: [CommonModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class ItemDescriptionComponent implements ControlValueAccessor, Validator, AfterViewInit {
  @Input() description: string;
  @Input() isEditable = false;
  @Input() isMultiLine = false;
  @Input() isRequired = false;
  @Input() isFocused = false;
  @ViewChild('itemDescriptionInput') descriptionInput: ElementRef;
  @ViewChild('itemDescriptionTextArea') descriptionTextArea: ElementRef;

  validationErrorState;
  onTouched: any;
  onChange: any;
  control: AbstractControl;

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
    // We may want to rethink holding the control ref and instead possibly remove validation messages from the component all together
    this.control = control;
    this.validationErrorState = this.isRequired && !control.value ? { required: true } : null;
    return this.validationErrorState;
  }

  writeValue(description: string): void {
    this.description = description;
  }

  ngAfterViewInit(): void {
    if (this.isFocused && this.isEditable) {
      this.focusDescriptionElement();
    }
  }

  focusDescriptionElement() {
    setTimeout(() => {
      if (this.isMultiLine) {
        this.descriptionTextArea.nativeElement.focus();
      } else {
        this.descriptionInput.nativeElement.focus();
      }
    }, 1000);
  }
}
