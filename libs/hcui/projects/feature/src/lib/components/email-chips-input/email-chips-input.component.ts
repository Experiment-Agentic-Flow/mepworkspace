import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, ControlValueAccessor, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-email-chips-input',
  templateUrl: './email-chips-input.component.html',
  styleUrls: ['./email-chips-input.component.scss']
})
export class EmailChipsInputComponent implements OnInit, ControlValueAccessor  {

  @Input() placeholder = "";
  @Input() validationError = "";

  _onChange: any;
_onTouched: any;
_disabled: boolean;
_value: any;
  emails: any[] = [];
  emailsSelectForm: FormGroup;
  
  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.emailsSelectForm = this.formBuilder.group({
      selectedEmailsFormControl: new FormControl(null, [
        this.chipsValidator.bind(this),      
      ]),
    });
  }

  hasValidEmail(item): boolean {
    if (item == null || item.name.trim().length === 0) {
      return false;
    }
    const emailFormControl = new FormControl(item.name, Validators.email);
    if (emailFormControl.errors !== null) {
      return false;
    }
    return true;
  }

  chipsValidator(control: AbstractControl) {
    const contactsFromSelectedChips = ((control && control.value) || []) as any[];
    const hasInvalidChips = contactsFromSelectedChips.some((email) => !this.hasValidEmail(email));

    return hasInvalidChips ? { invalidChips: true } : null;
  }

  registerOnChange(fn: any): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this._onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this._disabled = isDisabled;
  }

  writeValue(obj: any): void {
    this._value = obj;
  }

}
