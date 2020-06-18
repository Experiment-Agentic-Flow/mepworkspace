import * as contactsActions from './contacts.actions';
import { ContactOverview } from '@hcworkspace/contract-management/contacts/data-access';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = "contacts";

export interface ContactsState {
  contactsOverviews: ContactOverview[];
  error: any;
}

export const initialContactsState: ContactsState = {
  contactsOverviews: [],
  error: ''
}

export interface ContactsPartialState {
  readonly [CONTACTS_FEATURE_KEY]: ContactsState;
}

export const contactsReducer = createReducer(
  initialContactsState,
  on(contactsActions.loadContactsOverviewsSuccess, (state, action) => ({
    ...state,
    contactsOverviews: action.payload,
    error: ''
  })),
  on(contactsActions.loadContactsOverviewFailure, (state, action) => ({
    ...state,
    error: action.payload
  }))
);

export function reducer(state: ContactsState | undefined, action: Action) {
  return contactsReducer(state, action);
}
