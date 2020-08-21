import * as ContactsActions from './contacts.actions';
import { Contact } from '../models/contact';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = "contacts";

export interface ContactsState {
  contacts: Contact[];
  loadedContactsStatus: boolean,
}

export const initialContactsState: ContactsState = {
  contacts: [],
  loadedContactsStatus: false
}

export interface ContactsPartialState {
  readonly [CONTACTS_FEATURE_KEY]: ContactsState;
}

const reducer = createReducer(
  initialContactsState,
  on(ContactsActions.loadContactsSuccess, (state, action) => ({
    ...state,
    contacts: action.payload,
    loadedContactsStatus: true
  })),
  on(ContactsActions.loadContactsFailure, (state, action) => ({
    ...state,
    loadedContactsStatus: false,
  })),
  on(ContactsActions.createContactSuccess, (state, action) => ({
    ...state,
    contacts: [...state.contacts, action.payload],
  })),
  on(ContactsActions.deleteContactSuccess, (state, action) => ({
      ...state,
      contacts: state.contacts.filter(c => c.id !== action.payload)
  }))
);

export function contactsReducer(state: ContactsState | undefined, action: Action) {
  return reducer(state, action);
}
