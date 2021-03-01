import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl, Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

@Component({
  selector: 'mep-contacts-panel',
  templateUrl: './contacts-panel.component.html',
  styleUrls: ['./contacts-panel.component.scss'],
})
export class ContactsPanelComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen = true;
  @Output() public closeContactsPanel = new EventEmitter<any>();
  @Output() public saveContact = new EventEmitter<Contact>();

  contactForm: FormGroup;
  isIncompleteForm: boolean;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  closePanel() {
    this.isPanelOpen = false;
    this.isIncompleteForm = false;
    this.closeContactsPanel.emit('close');
  }

  onOpenPanel() {
    this.contactForm.get('firstName').setValue('');
    this.contactForm.get('lastName').setValue('');
    this.contactForm.get('email').setValue('');
    this.contactForm.get('company').setValue('');
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.isPanelOpen = true;
      this.isIncompleteForm = true;
      return;
    }
    const contact: Contact = {
      id: '',
      firstName: this.contactForm.get('firstName').value.trim(),
      lastName: this.contactForm.get('lastName').value.trim(),
      email: this.contactForm.get('email').value.trim(),
      company: this.contactForm.get('company').value.trim(),
    };

    this.saveContact.emit(contact);
    this.closePanel();
  }

  initForm() {
    this.contactForm = this.formBuilder.group({
      id: [],
      firstName: [],
      lastName: ['', [this.whitespaceValidator]],
      email: ['', [Validators.email]],
      company: [],
    });
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }
}
