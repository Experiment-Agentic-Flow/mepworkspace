import { Injectable } from "@angular/core";
import { ContactsPartialState } from "./contacts.reducer";
import { Store } from "@ngrx/store";
import { contactsQuery } from "./contacts.selectors";
import * as contactsActions from './contacts.actions';

Injectable()
export class ContactsFacade {
  error$ = this.store.select(contactsQuery.getError);
  contactsOverviews$ = this.store.select(contactsQuery.getContactsOverviews);
  loadedContactsOverviewsStatus$ = this.store.select(contactsQuery.getLoadedContactsOverviewsStatus);

  constructor(private store: Store<ContactsPartialState>) {}

  loadContactsOverviews() {
    this.store.dispatch(contactsActions.loadContactsOverviews());
  }
}
