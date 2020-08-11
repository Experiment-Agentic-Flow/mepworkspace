import { createAction, props } from '@ngrx/store';
import { Contact } from '../models/contact';

export enum ContactsActionTypes {
  LoadContacts = '[Contacts] Load Contacts',
  LoadContactsSuccess = '[Contacts] Load Contacts Success',
  LoadContactsFailure = '[Contacts] Load Contacts Failure',

  CreateContact = '[Contacts] Create Contact',
  CreateContactSuccess = '[Contacts] Create Contact Success',
  CreateContactFailure = '[Contacts] Create Contact Failure'
}

export const loadContacts = createAction(
  ContactsActionTypes.LoadContacts
);

export const loadContactsSuccess = createAction(
  ContactsActionTypes.LoadContactsSuccess,
  props<{ payload: Contact[] }>()
)

export const loadContactsFailure = createAction(
  ContactsActionTypes.LoadContactsFailure,
)

export const createContact = createAction(
  ContactsActionTypes.CreateContact,
  props<{ payload: Contact }>()
)

export const createContactSuccess = createAction(
  ContactsActionTypes.CreateContactSuccess,
  props<{ payload: Contact }>()
)

export const createContactFailure = createAction(
  ContactsActionTypes.CreateContactFailure
)