import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import * as ContactsActions from './contacts.actions';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = 'contacts';

export interface ContactsState {
  contacts: Contact[];
  contactSaved: Contact;
  loadedContactsStatus: boolean;
  isBusy: boolean; // used for busy spinner
  isPanelOpen: boolean;
  alterActionContactStatus: boolean;
}

export const initialContactsState: ContactsState = {
  contacts: [],
  contactSaved: null,
  loadedContactsStatus: false,
  isBusy: false,
  isPanelOpen: false,
  alterActionContactStatus: false,
};

export interface ContactsPartialState {
  readonly [CONTACTS_FEATURE_KEY]: ContactsState;
}

const reducer = createReducer(
  initialContactsState,
  on(ContactsActions.loadContactsSuccess, (state, action) => ({
    ...state,
    contacts: action.payload,
    contactSaved: null,
    loadedContactsStatus: true,
    alterActionContactStatus: false,
  })),
  on(ContactsActions.loadContactsFailure, (state, action) => ({
    ...state,
    loadedContactsStatus: false,
    alterActionContactStatus: false,
  })),
  on(ContactsActions.saveContact, (state) => {
    return {
      ...state,
      isBusy: true,
      isPanelOpen: true,
      alterActionContactStatus: false,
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
      contactSaved: action.payload,
      isBusy: false,
      isPanelOpen: false,
      alterActionContactStatus: true,
    };
  }),
  on(ContactsActions.saveContactFailure, (state) => {
    return {
      ...state,
      isBusy: false,
      isPanelOpen: true,
      alterActionContactStatus: false,
    };
  }),
  on(ContactsActions.deleteContact, (state) => {
    return {
      ...state,
      isBusy: true,
      alterActionContactStatus: false,
    };
  }),
  on(ContactsActions.deleteContactSuccess, (state, action) => ({
    ...state,
    contacts: state.contacts.filter((f) => f.id !== action.payload),
    isBusy: false,
    alterActionContactStatus: true,
  })),
  on(ContactsActions.deleteContactFailure, (state) => ({
    ...state,
    isBusy: false,
    alterActionContactStatus: false,
  })),
  on(ContactsActions.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
    alterActionContactStatus: false,
  })),
  on(ContactsActions.closePanel, (state) => ({
    ...state,
    contactSaved: null,
    isPanelOpen: false,
    alterActionContactStatus: false,
  }))
);

export function contactsReducer(state: ContactsState | undefined, action: Action) {
  return reducer(state, action);
}
