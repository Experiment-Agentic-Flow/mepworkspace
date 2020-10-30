import { Component, OnInit, Output, EventEmitter, Input, OnDestroy } from '@angular/core';
import { Contact } from '@hcworkspace/contacts/data-access';
import { Observable } from 'rxjs';
import { map, pairwise, takeWhile } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'mep-contact-select',
  templateUrl: './contact-select.component.html',
  styleUrls: ['./contact-select.component.scss']
})
export class ContactSelectComponent implements OnInit,OnDestroy {
  private _selectedContacts: Contact[];

  alive = true;
  sortedContacts: Contact[];
  @Input() contacts$: Observable<Contact[]>;
  @Input() set selectedContacts(value: Contact[]){
    this._selectedContacts = value;
    this.selectedContactsChange.emit(value);
  }
  get selectedContacts(){
    return this._selectedContacts
  };
  @Output() selectedContactsChange = new EventEmitter<Contact[]>();
  @Output() createNewContact = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {
    this.contacts$.pipe(
      pairwise(),
      map(pair => {
          const sortedContacts = [...pair[1]].sort((a,b) => this.compareContacts(a,b));
          const difference =  _.differenceBy(pair[1],pair[0],'id');
          const createdContactOnTheFly = difference.length === 1 ? difference[0] : null;
          return {
            sortedContacts: sortedContacts,
            createdContact: createdContactOnTheFly
          }
      }),
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.sortedContacts = data.sortedContacts;
      if(data.createdContact){
        this.selectedContacts = [...this.selectedContacts,data.createdContact]
      }
    });
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  getContactFormattedName(contact: Contact) {
    if (contact.firstName === '' && contact.lastName === '' && contact.company === '') {
      return contact.email;
    }
    const fullName = [contact.firstName, contact.lastName].join(' ');
    const formattedName = contact.company ? `${fullName} (${contact.company})` : fullName;

    return formattedName.trim();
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

  onCreateNewContact(){
    this.createNewContact.emit();
  }

  searchContactFn(term: string, item: any) {
    term = term.toLocaleLowerCase();
    const fullName = [item.firstName, item.lastName].join(' ').toLocaleLowerCase();
    const company = item.company.toLocaleLowerCase();
    const email = item.email.toLocaleLowerCase();

    return fullName.indexOf(term) > -1 || company.indexOf(term) > -1 || email.indexOf(term) > -1;
  }

  onSelectionChanged(event) {
    this.selectedContactsChange.emit(event);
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
}
