import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Contact } from '@hcworkspace/contacts/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-contact-select',
  templateUrl: './contact-select.component.html',
  styleUrls: ['./contact-select.component.scss']
})
export class ContactSelectComponent implements OnInit {
  @Input() contacts$: Observable<Contact[]>;
  @Output() contactsChanged = new EventEmitter<Contact[]>();
  contactSelectForm: FormGroup;

  constructor(private router: Router, private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.contacts$ = this.contacts$.pipe(map(data => data.sort((a, b) => this.compareContacts(a, b))));
    this.contactSelectForm = this.formBuilder.group({
      selectedContactsFormControl: new FormControl(null, [this.chipsValidator.bind(this)])
    });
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
    this.contactSelectForm.get('selectedContactsFormControl').reset();
  }

  compareContacts(first: Contact, second: Contact) {
    if (first.firstName < second.firstName) {
      return -1;
    }

    if (first.firstName > second.firstName) {
      return 1;
    }

    if (first.lastName < second.lastName) {
      return -1;
    }

    if (first.lastName > second.lastName) {
      return 1;
    }

    if (first.company < second.company) {
      return -1;
    }

    if (first.company > second.company) {
      return 1;
    }

    return 0;
  }

  redirectToCreateNewContactPage() {
    this.router.navigate(['/contacts/details']);
  }

  searchContactFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const fullName = [item.firstName, item.lastName].join(' ').toLocaleLowerCase();
    const company = item.company.toLocaleLowerCase();
    const email = item.email.toLocaleLowerCase();

    return fullName.indexOf(term) > -1 || company.indexOf(term) > -1 || email.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    this.contactsChanged.emit(event);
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

  addCustomEmailOnlyContactTag = (customEmail: string) => {
    const contactWithCustomEmail: Contact = {
      id: customEmail,
      email: customEmail,
      firstName: '',
      lastName: '',
      company: ''
    };
    return contactWithCustomEmail;
  };

  hasValidEmail(contact: Contact): boolean {
    if (contact.email.trim().length === 0) {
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
    const hasInvalidChips = contactsFromSelectedChips.some(contact => !this.hasValidEmail(contact));

    return hasInvalidChips ? { invalidChips: true } : null;
  }
}
