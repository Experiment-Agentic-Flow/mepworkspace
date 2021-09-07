import { Component, forwardRef, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, ControlValueAccessor, FormBuilder, FormControl, FormGroup, NG_VALUE_ACCESSOR, Validators } from '@angular/forms';
import { NgSelectComponent } from '@ng-select/ng-select';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-email-chips-input',
  templateUrl: './email-chips-input.component.html',
  styleUrls: ['./email-chips-input.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => EmailChipsInputComponent),
    multi: true
  }],
})
export class EmailChipsInputComponent implements OnInit, ControlValueAccessor {
  @ViewChild(NgSelectComponent) ref: NgSelectComponent;

  @Input() placeholder = "";
  @Input() validationError = "";
  @Input() items: any[];
  
  public get invalidInput(){
    return this.emailsForm.invalid;
  }
  private emailsForm: FormGroup;

  emails: any[] = [];
  
  constructor(private formBuilder: FormBuilder) {}

  _onChange: any;
  _onTouched: any;
  _disabled: boolean;
  _value: any;
 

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

  ngOnInit(): void {
    this.emailsForm = this.formBuilder.group({
      emailsControl: new FormControl(null, [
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

}
