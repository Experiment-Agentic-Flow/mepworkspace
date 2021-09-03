import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-email-chips-input',
  templateUrl: './email-chips-input.component.html',
  styleUrls: ['./email-chips-input.component.scss']
})
export class EmailChipsInputComponent implements OnInit {


  @Input() emails$: Observable<string[]>; 
  @Input() placeholder = "";
  @Input() validationError = "";
  
  get emailsForm(): FormGroup {
    return this._emailsForm;
  }
  private _emailsForm: FormGroup;

  emails: any[] = [];

  public get emailsControl() {
    return this._emailsForm?.get('emailsControl') || undefined;
  }

  @Input() set value(value){
    this.emailsControl.setValue(value);
  }
  get value() { return this.emailsForm.get('emailsControl').value; }
  
  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this._emailsForm = this.formBuilder.group({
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
