import * as contactsActions from './contacts.actions';
import { ContactOverview } from '@hcworkspace/contract-management/contacts/data-access';
import { on, createReducer } from '@ngrx/store';

export interface ContactsState {
  contactsOverviews: ContactOverview[];
  error: string;
}

const initialState: ContactsState = {
  contactsOverviews: [],
  error: ''
}

export const contactsReducer = createReducer(
  initialState,
  on(contactsActions.loadContactsOverviewsSuccess, (state, action) => ({
    ...state,
    contactsOverviews: action.payload,
    error: ''
  })),
  on(contactsActions.loadContactsOverviewFailure, (state, action) => ({
    ...state,
    error: action.payload
  }))
)
