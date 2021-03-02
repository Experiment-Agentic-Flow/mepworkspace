import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { ContactsFacade, Contact } from '@hcworkspace/shared/contacts/data-access';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeContactsPanel = new EventEmitter<any>();

  contactForm: FormGroup;
  isFormSubmitted = false;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.contactForm = this.formBuilder.group({
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    });
  }

  closePanel() {
    this.closeContactsPanel.emit('close');
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      return;
    }
    const contact: Contact = {
      id: this.contactForm.get('id').value,
      firstName: this.contactForm.get('firstName').value.trim(),
      lastName: this.contactForm.get('lastName').value.trim(),
      email: this.contactForm.get('email').value.trim(),
      company: this.contactForm.get('company').value.trim(),
      addressLine1: this.contactForm.get('addressLine1').value.trim(),
      addressLine2: this.contactForm.get('addressLine2').value.trim(),
      city: this.contactForm.get('city').value.trim(),
      stateProvince: this.contactForm.get('stateProvince').value.trim(),
      postalCode: this.contactForm.get('postalCode').value.trim(),
      country: this.contactForm.get('country').value.trim(),
    };

    this.closeContactsPanel.emit(contact);
    this.closePanel();
  }
}
