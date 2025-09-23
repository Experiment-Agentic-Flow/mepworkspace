import { Injectable } from '@angular/core';
import { ContactsPartialState } from './contacts.reducer';
import { Store } from '@ngrx/store';
import { contactsQuery } from './contacts.selectors';
import * as ContactsActions from './contacts.actions';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

@Injectable()
export class ContactsFacade {
  contacts$ = this.store.select(contactsQuery.getContacts);
  contacts = this.store.selectSignal(contactsQuery.getContacts);
  contactSaved$ = this.store.select(contactsQuery.getContactSaved);
  contactSaved = this.store.selectSignal(contactsQuery.getContactSaved);
  loadedContactsStatus$ = this.store.select(contactsQuery.getLoadedContactsStatus);
  isBusy$ = this.store.select(contactsQuery.getStatus);
  isPanelOpen$ = this.store.select(contactsQuery.getStatusPanel);
  isPanelOpen = this.store.selectSignal(contactsQuery.getStatusPanel);
  alterActionContactStatus$ = this.store.select(contactsQuery.getAlterActionContactStatus);

  constructor(private store: Store<ContactsPartialState>) {}

  loadContacts() {
    this.store.dispatch(ContactsActions.loadContacts());
  }

  saveContact(contact: Contact) {
    this.store.dispatch(ContactsActions.saveContact({ payload: contact }));
  }

  deleteContact(contactId: string) {
    this.store.dispatch(ContactsActions.deleteContact({ payload: contactId }));
  }

  openPanel() {
    this.store.dispatch(ContactsActions.openPanel());
  }

  closePanel() {
    this.store.dispatch(ContactsActions.closePanel());
  }
}
