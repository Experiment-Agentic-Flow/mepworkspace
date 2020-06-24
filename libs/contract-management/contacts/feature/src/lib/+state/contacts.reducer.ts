import * as contactsActions from './contacts.actions';
import { ContactOverview } from '@hcworkspace/contract-management/contacts/data-access';
import { on, createReducer, Action } from '@ngrx/store';

export const CONTACTS_FEATURE_KEY = "contacts";

export interface ContactsState {
  contactsOverviews: ContactOverview[];
  loadedContactsOverviewsStatus: boolean,
  error: any;
}

export const initialContactsState: ContactsState = {
  contactsOverviews: [],
  loadedContactsOverviewsStatus: false,
  error: ''
}

export interface ContactsPartialState {
  readonly [CONTACTS_FEATURE_KEY]: ContactsState;
}

const reducer = createReducer(
  initialContactsState,
  on(contactsActions.loadContactsOverviewsSuccess, (state, action) => ({
    ...state,
    contactsOverviews: action.payload,
    loadedContactsOverviewsStatus: true,
    error: ''
  })),
  on(contactsActions.loadContactsOverviewFailure, (state, action) => ({
    ...state,
    loadedContactsOverviewsStatus: false,
    error: action.payload
  }))
);

export function contactsReducer(state: ContactsState | undefined, action: Action) {
  return reducer(state, action);
}
