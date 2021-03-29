import { Contact } from './../models/contact';
import * as ContactsActions from './contacts.actions';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = 'contacts';

export interface ContactsState {
  contacts: Contact[];
  loadedContactsStatus: boolean;
  isBusy: boolean; // used for busy spinner
  isPanelOpen: boolean;
}

export const initialContactsState: ContactsState = {
  contacts: [],
  loadedContactsStatus: false,
  isBusy: false,
  isPanelOpen: false,
};

export interface ContactsPartialState {
  readonly [CONTACTS_FEATURE_KEY]: ContactsState;
}

const reducer = createReducer(
  initialContactsState,
  on(ContactsActions.loadContactsSuccess, (state, action) => ({
    ...state,
    contacts: action.payload,
    loadedContactsStatus: true,
  })),
  on(ContactsActions.loadContactsFailure, (state, action) => ({
    ...state,
    loadedContactsStatus: false,
  })),
  on(ContactsActions.saveContact, (state) => {
    return {
      ...state,
      isBusy: true,
      isPanelOpen: true,
    };
  }),
  on(ContactsActions.saveContactSuccess, (state, action) => {
    let updatedContacts: Contact[];
    if (state.contacts.findIndex((item) => item.id === action.payload.id) > -1) {
      updatedContacts = state.contacts.map((item) => (item.id === action.payload.id ? action.payload : item));
    } else {
      updatedContacts = [...state.contacts, action.payload];
    }
    return {
      ...state,
      contacts: updatedContacts,
      isBusy: false,
      isPanelOpen: false,
    };
  }),
  on(ContactsActions.saveContactFailure, (state) => {
    return {
      ...state,
      isBusy: false,
      isPanelOpen: true,
    };
  }),
  on(ContactsActions.deleteContact, (state) => {
    return {
      ...state,
      isBusy: true,
      isPanelOpen: true,
    };
  }),
  on(ContactsActions.deleteContactSuccess, (state, action) => {
    let updatedContacts: Contact[];

    if (state.contacts.findIndex((item) => item.id === action.payload) > -1) {
      updatedContacts = state.contacts.filter((f) => f.id !== action.payload);

      return {
        ...state,
        contacts: updatedContacts,
        isBusy: false,
        isPanelOpen: false,
      };
    }
    return {
      ...state,
      isBusy: false,
      isPanelOpen: false,
    };
  }),
  on(ContactsActions.deleteContactFailure, (state) => ({
    ...state,
    isBusy: false,
    isPanelOpen: true,
  })),
  on(ContactsActions.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
  })),
  on(ContactsActions.closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
  }))
);

export function contactsReducer(state: ContactsState | undefined, action: Action) {
  return reducer(state, action);
}
