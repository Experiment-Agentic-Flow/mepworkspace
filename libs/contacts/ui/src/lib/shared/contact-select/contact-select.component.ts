import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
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
  @Input() selectedContacts: Contact[];
  @Output() contactsChanged = new EventEmitter<Contact[]>();

  displayValueMaxLength = 40;

  constructor(private router: Router) {}

  ngOnInit() {
    this.contacts$ = this.contacts$.pipe(map(data => data.sort((a, b) => this.compareContacts(a, b))));
  }

  getContactFormattedName(contact: Contact) {
    if (contact.firstName === '' && contact.lastName === '' && contact.company === '') {
      return contact.email.slice(0,this.displayValueMaxLength);
    }
    const fullName = [contact.firstName, contact.lastName].join(' ');
    const formattedName = contact.company ? `${fullName} (${contact.company})` : fullName;

    return formattedName.slice(0,this.displayValueMaxLength).trim();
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
      return tooltipValue.slice(0,this.displayValueMaxLength);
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
}
