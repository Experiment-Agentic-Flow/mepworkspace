import { Component, OnInit, Output, EventEmitter, Input, OnDestroy, AfterViewInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Validators } from '@angular/forms';
import { Contact } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { filter, map, pairwise, takeWhile } from 'rxjs/operators';
import { differenceBy } from 'lodash';

@Component({
  selector: 'mep-contact-select',
  templateUrl: './contact-select.component.html',
  styleUrls: ['./contact-select.component.scss'],
})
export class ContactSelectComponent implements OnInit, OnDestroy, AfterViewInit {
  alive = true;
  sortedContacts$: Observable<Contact[]>;
  @Input() contacts$: Observable<Contact[]>;
  @Input() allowMultipleSelection = false;
  @Input() addTag = false;
  @Input() placeholder = '';
  @Input() set selectedContact(contact: Contact) {
    this.contactSelectForm?.reset();
    if (contact && Object.keys(contact).length !== 0) {
      this.contactSelectForm?.get('selectedContactsFormControl')?.setValue([contact]);
    }
  }
  @Output() selectedContactsChange = new EventEmitter<Contact[]>();
  @Output() createNewContact = new EventEmitter<any>();
  contactSelectForm: FormGroup;
  showRequiredValidatorError = false;
  isMouseOnContactSelectorFooter = false;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.sortedContacts$ = this.contacts$.pipe(map((data) => data.sort((a, b) => this.compareContacts(a, b))));
    this.contactSelectForm = this.formBuilder.group({
      selectedContactsFormControl: new FormControl(null, [
        this.chipsValidator.bind(this),
        this.customRequiredValidator.bind(this),
      ]),
    });
  }

  ngAfterViewInit(): void {
    this.sortedContacts$
      .pipe(
        takeWhile(() => this.alive),
        pairwise(), // Retrieves consecutive emitted lists in order to detect the new contact created on the fly
        map((pair) => {
          const difference = differenceBy(pair[1], pair[0], 'id');
          const createdContactOnTheFly = difference.length === 1 ? difference[0] : null;
          return createdContactOnTheFly;
        }),
        filter((createdContactOnTheFly) => createdContactOnTheFly)
      )
      .subscribe((createdContactOnTheFly) => {
        const contactsFromControl = (this.contactSelectForm.get('selectedContactsFormControl').value ||
          []) as Contact[];
        const selectedContacts = [...contactsFromControl, createdContactOnTheFly];
        this.contactSelectForm.setValue({ selectedContactsFormControl: selectedContacts });
        this.selectedContactsChange.emit(selectedContacts);
      });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  onContactSelectorFooterOut() {
    return (this.isMouseOnContactSelectorFooter = false);
  }

  onContactSelectorFooterHover() {
    return (this.isMouseOnContactSelectorFooter = true);
  }

  getContactFormattedName(contact: Contact) {
    if (contact.firstName === '' && contact.lastName === '' && contact.company === '') {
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
    const firstContactKey = [first.firstName, first.lastName, first.company].join(' ').trim();
    const secondContactKey = [second.firstName, second.lastName, second.company].join(' ').trim();

    if (firstContactKey.toLocaleLowerCase() < secondContactKey.toLocaleLowerCase()) {
      return -1;
    }

    if (firstContactKey.toLocaleLowerCase() > secondContactKey.toLocaleLowerCase()) {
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
    //check event lenght to emit empty when clearing selection
    if (this.allowMultipleSelection || !event.length) {
      this.selectedContactsChange.emit(event);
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
    if (this.showRequiredValidatorError && contactsFromSelectedChips.length === 0) {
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
}
