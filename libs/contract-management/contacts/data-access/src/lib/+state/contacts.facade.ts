import { Injectable } from "@angular/core";
import { ContactsPartialState } from "./contacts.reducer";
import { Store } from "@ngrx/store";
import { contactsQuery } from "./contacts.selectors";
import * as contactsActions from './contacts.actions';

Injectable()
export class ContactsFacade {
  error$ = this.store.select(contactsQuery.getError);
  contacts$ = this.store.select(contactsQuery.getContacts);
  loadedContactsStatus$ = this.store.select(contactsQuery.getLoadedContactsStatus);

  constructor(private store: Store<ContactsPartialState>) {}

  loadContacts() {
    this.store.dispatch(contactsActions.loadContacts());
  }
}
