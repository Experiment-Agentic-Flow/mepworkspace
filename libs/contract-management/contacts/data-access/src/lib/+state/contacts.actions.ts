import { createAction, props } from '@ngrx/store';
import { Contact } from '../models/contact';

export enum ContactsActionTypes {
  LoadContacts = '[Contacts] Load Contacts',
  LoadContactsSuccess = '[Contacts] Load Contacts Success',
  LoadContactsFailure = '[Contacts] Load Contacts Failure'
}

export const loadContacts = createAction(
  ContactsActionTypes.LoadContacts
);

export const loadContactsSuccess = createAction(
  ContactsActionTypes.LoadContactsSuccess,
  props<{payload: Contact[]}>()
)

export const loadContactsFailure = createAction(
  ContactsActionTypes.LoadContactsFailure,
  props<{payload: any}>()
)
