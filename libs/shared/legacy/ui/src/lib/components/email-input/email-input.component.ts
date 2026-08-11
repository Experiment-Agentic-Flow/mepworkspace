import { Component, forwardRef, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NG_VALIDATORS,
  FormGroup,
  FormControl,
  Validator,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { NgSelectComponent } from '@ng-select/ng-select';
import { emailChipsValidator, hasValidEmail } from '../../validators/email-validator';

@Component({
  selector: 'mep-email-input',
  templateUrl: './email-input.component.html',
  styleUrls: ['./email-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EmailInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => EmailInputComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailInputComponent implements OnInit, ControlValueAccessor, Validator {
  @ViewChild(NgSelectComponent) emailSelect: NgSelectComponent;

  public onTouched: () => void = null;

  @Input() placeholderText: string;
  @Input() maxHeight: string;
  emailItems: string[] = [];

  public emailForm: FormGroup = new FormGroup({
    emails: new FormControl('', [emailChipsValidator]),
  });
  constructor() {}

  ngOnInit() {}

  writeValue(val: any): void {
    this.emailForm.setValue({ emails: val });
  }

  registerOnChange(fn: any): void {
    this.emailForm.valueChanges.subscribe(fn);
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.emailForm.disable() : this.emailForm.enable();
  }

  validate(c: AbstractControl): ValidationErrors | null {
    return this.emailForm.valid ? null : { invalidEmail: { valid: false, message: 'Invalid Email' } };
  }

  reset() {
    this.emailForm.reset();
  }

  onBlur($event: Event) {
    if (this.emailSelect.showAddTag) {
      this.emailSelect.selectTag();
    }

    $event.preventDefault();
  }

  hasValidEmail(item) {
    return hasValidEmail(item);
  }
}
