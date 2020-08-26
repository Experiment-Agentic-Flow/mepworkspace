import * as ContactsActions from './contacts.actions';
import { Contact } from '../models/contact';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = 'contacts';

export interface ContactsState {
  contacts: Contact[];
  loadedContactsStatus: boolean;
}

export const initialContactsState: ContactsState = {
  contacts: [],
  loadedContactsStatus: false
};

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
    loadedContactsStatus: false
  })),
  on(ContactsActions.createContactSuccess, (state, action) => ({
    ...state,
    contacts:
      state.contacts.findIndex(item => item.id === action.payload.id) > -1
        ? state.contacts.map(item => (item.id === action.payload.id ? action.payload : item))
        : [...state.contacts, action.payload]
   
  }))
);

export function contactsReducer(state: ContactsState | undefined, action: Action) {
  return reducer(state, action);
}
