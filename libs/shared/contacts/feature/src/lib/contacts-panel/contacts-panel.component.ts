import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input() isSpinnerVisible: boolean;
  @Input() isPanelOpen: boolean;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();

  contactForm: FormGroup;
  isOnSubmit: boolean;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  onClosePanel() {
    this.closeContactsPanel.emit('close');
  }

  onOpenPanel() {
    this.reset();
  }

  reset() {
    this.isOnSubmit = false;
    this.contactForm.reset();
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.contactForm.invalid) {
      return;
    }
    const contact: Contact = {
      id: '',
      firstName: this.contactForm.get('firstName').value
        ? this.contactForm.get('firstName').value.trim()
        : this.contactForm.get('firstName').setValue(''),
      lastName: this.contactForm.get('lastName').value
        ? this.contactForm.get('lastName').value.trim()
        : this.contactForm.get('lastName').setValue(''),
      email: this.contactForm.get('email').value
        ? this.contactForm.get('email').value.trim()
        : this.contactForm.get('email').setValue(''),
      company: this.contactForm.get('company').value
        ? this.contactForm.get('company').value.trim()
        : this.contactForm.get('company').setValue(''),
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    this.saveContact.emit(contact);
  }

  initForm() {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: ['', [this.whitespaceValidator]],
      email: ['', [Validators.email]],
      company: [],
      addressLine1: [],
      addressLine2: [],
      city: [],
      stateProvince: [],
      postalCode: [],
      country: [],
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }

  public get lastName() {
    return this.contactForm.get('lastName');
  }

  public get email() {
    return this.contactForm.get('email');
  }

  public get showWarningForInvalidLastName() {
    return this.lastName.invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidEmail() {
    return this.email.invalid && this.isOnSubmit;
  }
}
