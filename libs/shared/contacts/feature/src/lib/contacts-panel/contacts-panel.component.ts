import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input() isSpinnerVisible$: Observable<boolean>;
  @Input() isPanelOpen$: Observable<boolean>;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();

  contactForm: FormGroup;
  isIncompleteForm: boolean;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  closePanel() {
    this.isIncompleteForm = false;
    this.closeContactsPanel.emit('close');
  }

  onOpenPanel() {
    this.isIncompleteForm = false;
    this.clearPanel();
  }

  clearPanel() {
    this.contactForm.reset();
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.isIncompleteForm = true;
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
      addressLine1: this.contactForm.get('addressLine1').value
        ? this.contactForm.get('addressLine1').value.trim()
        : this.contactForm.get('addressLine1').setValue(''),
      addressLine2: this.contactForm.get('addressLine2').value
        ? this.contactForm.get('addressLine2').value.trim()
        : this.contactForm.get('addressLine2').setValue(''),
      city: this.contactForm.get('city').value
        ? this.contactForm.get('city').value.trim()
        : this.contactForm.get('city').setValue(''),
      stateProvince: this.contactForm.get('stateProvince').value
        ? this.contactForm.get('stateProvince').value.trim()
        : this.contactForm.get('stateProvince').setValue(''),
      postalCode: this.contactForm.get('postalCode').value
        ? this.contactForm.get('postalCode').value.trim()
        : this.contactForm.get('postalCode').setValue(''),
      country: this.contactForm.get('country').value
        ? this.contactForm.get('country').value.trim()
        : this.contactForm.get('country').setValue(''),
    };
    this.saveContact.emit(contact);
  }

  initForm() {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: ['', [Validators.required]],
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
}
