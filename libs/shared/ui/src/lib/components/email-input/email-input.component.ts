import { Component, forwardRef, Input, OnInit, ViewChild } from '@angular/core';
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
})

export class EmailInputComponent implements OnInit, ControlValueAccessor, Validator {
  @ViewChild(NgSelectComponent) emailSelect: NgSelectComponent;

  public onTouched: () => void = null;

  @Input() placeholderText: string;
  @Input() maxHeight: string;
  emailItems: {};

  public emailForm: FormGroup = new FormGroup({
    emails: new FormControl('', [emailChipsValidator]),
  });
  constructor() {}

  ngOnInit() {}

  writeValue(val: any): void {
    val && this.emailForm.setValue(val, { emitEvent: false });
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

  reset(){
    this.emailForm.reset();
  }

  onBlur($event: Event) {
    const searchTerm = this.emailSelect.searchTerm;
    if (searchTerm){
      this.emailSelect.searchTerm = "";
      const emails = this.emailForm.value.emails || [];
      this.emailForm.get('emails').setValue([...emails,searchTerm]);
    }
  }

  hasValidEmail(item) {
    return hasValidEmail(item);
  }
}
