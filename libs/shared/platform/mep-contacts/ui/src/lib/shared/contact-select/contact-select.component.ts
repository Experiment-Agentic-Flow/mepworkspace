import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, FormGroupDirective } from '@angular/forms';
import { Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

@Component({
  selector: 'mep-contact-select',
  templateUrl: './contact-select.component.html',
  styleUrls: ['./contact-select.component.scss'],
  standalone: false
})
export class ContactSelectComponent implements OnInit {
  @ViewChild(FormGroupDirective) formDirective: FormGroupDirective;

  @Input() contacts$: Observable<Contact[]>;
  @Input() allowMultipleSelection = false;
  @Input() placeholder = '';
  @Input() set selectedContact(contact: Contact) {
    this.contactSelectForm?.reset();
    if (contact && Object.keys(contact).length !== 0) {
      this.contactSelectForm?.get('selectedContactsFormControl')?.setValue([contact]);
    }
  }
  @Input() selectedContacts: Contact[] = [];
  @Input() hideDropdown = false;
  @Input() isRequired = true;
  @Input() showCreateContactButton = true;

  @Output() selectedContactsChange = new EventEmitter<Contact[]>();
  @Output() createNewContact = new EventEmitter<any>();

  sortedContacts$: Observable<Contact[]>;
  contactSelectForm: FormGroup;
  showRequiredValidatorError = false;
  isMouseOnContactSelectorFooter = false;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.sortedContacts$ = this.contacts$.pipe(
      map((data) => cloneDeep(data).sort((a, b) => this.compareContacts(a, b)))
    );
    this.contactSelectForm = this.formBuilder.group({
      selectedContactsFormControl: new FormControl(
        [],
        [this.chipsValidator.bind(this), this.customRequiredValidator.bind(this)]
      ),
    });
  }

  onAddTag(event: KeyboardEvent) {
    const inputValue = (event.target as HTMLInputElement).value.trim();

    if ((event.key === ',' || event.key === 'Enter') && inputValue !== '') {
      event.preventDefault();

      const newItem = inputValue.split(',').map((item) => item.trim());
      const newContact = newItem.map((item) => ({ id: item, email: item }) as Contact);

      this.selectedContacts = this.selectedContacts.concat(newContact);
      this.contactSelectForm.get('selectedContactsFormControl').setValue(this.selectedContacts);

      this.onSelectionChanged(this.selectedContacts);
      (event.target as HTMLInputElement).value = '';
    }
  }

  onItemRemove(event: any) {
    this.selectedContacts = this.selectedContacts.filter((contact) => contact.id !== event.value.id);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (
      changes.isRequired &&
      !changes.isRequired.firstChange &&
      !changes.isRequired.currentValue &&
      this.formDirective.touched
    ) {
      this.validateSelectedContacts();
    }
  }

  onContactSelectorFooterOut() {
    return (this.isMouseOnContactSelectorFooter = false);
  }

  onContactSelectorFooterHover() {
    return (this.isMouseOnContactSelectorFooter = true);
  }

  getContactFormattedName(contact: Contact) {
    if (!contact.firstName && !contact.lastName && !contact.company) {
      return contact.email;
    }
    const fullName = [contact.firstName, contact.lastName].join(' ');
    const formattedName = contact.company ? `${fullName} (${contact.company})` : fullName;

    return formattedName.trim();
  }

  clearSelectedContacts() {
    this.showRequiredValidatorError = false;
    this.contactSelectForm.get('selectedContactsFormControl').reset();
  }

  validateSelectedContacts(): boolean {
    const selectedContactsFormControl = this.contactSelectForm.get('selectedContactsFormControl');
    const controlValue = selectedContactsFormControl.value as Contact[];
    if (selectedContactsFormControl.getError('invalidChips') || controlValue === null || controlValue.length === 0) {
      this.showRequiredValidatorError = true;
      selectedContactsFormControl.updateValueAndValidity();
      return false;
    }
    return true;
  }

  compareContacts(first: Contact, second: Contact) {
    const firstContactKey = [first.firstName, first.lastName, first.company].join(' ').trim().toLocaleLowerCase();
    const secondContactKey = [second.firstName, second.lastName, second.company].join(' ').trim().toLocaleLowerCase();

    if (firstContactKey < secondContactKey) {
      return -1;
    }

    if (firstContactKey > secondContactKey) {
      return 1;
    }

    return 0;
  }

  onCreateNewContact() {
    this.createNewContact.emit();
  }

  searchContactFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const fullName = [item.firstName, item.lastName].join(' ').toLocaleLowerCase();
    const company = item.company?.toLocaleLowerCase();
    const email = item.email?.toLocaleLowerCase();

    return fullName.indexOf(term) > -1 || company?.indexOf(term) > -1 || email?.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    //for single selection the change event will be emited onAdd.
    //check allowMultipleSelection to avoid emit twice the same event
    //check event length to emit empty when clearing selection
    if (this.allowMultipleSelection || !event.length) {
      this.selectedContactsChange.emit(event);
    }

    if (event.length === 0) {
      this.selectedContacts = [];
    }
  }

  getContactChipTooltipValue(contact: Contact) {
    if (contact.firstName === '' && contact.lastName === '') {
      return contact.company;
    } else {
      const fullName = [contact.firstName, contact.lastName].join(' ').trim();
      const tooltipValue = contact.company ? `${fullName} (${contact.company})` : fullName;
      return tooltipValue;
    }
  }

  hasValidEmail(contact: Contact): boolean {
    if (contact.email == null || contact.email.trim().length === 0) {
      return false;
    }
    const emailFormControl = new FormControl(contact.email, Validators.email);
    if (emailFormControl.errors !== null) {
      return false;
    }
    return true;
  }

  chipsValidator(control: AbstractControl) {
    const contactsFromSelectedChips = ((control && control.value) || []) as Contact[];
    const hasInvalidChips = contactsFromSelectedChips.some((contact) => !this.hasValidEmail(contact));
    return hasInvalidChips ? { invalidChips: true } : null;
  }

  customRequiredValidator(control: AbstractControl) {
    const contactsFromSelectedChips = ((control && control.value) || []) as Contact[];
    if (this.showRequiredValidatorError && contactsFromSelectedChips.length === 0 && this.isRequired) {
      return { required: true };
    }
    return null;
  }

  onAdd(event: Contact) {
    if (!this.allowMultipleSelection) {
      this.contactSelectForm.reset();
      this.contactSelectForm.get('selectedContactsFormControl').setValue([event]);
      const selectedContact = [event] as Contact[];
      this.selectedContactsChange.emit(selectedContact);
    }
  }

  onContactOnTheFlyCreated(contact) {
    const contactsFromControl = this.contactSelectForm.get('selectedContactsFormControl').value as Contact[];
    const selectedContacts = [...contactsFromControl, contact];
    this.contactSelectForm.setValue({ selectedContactsFormControl: selectedContacts });
    this.selectedContactsChange.emit(selectedContacts);
  }
}
