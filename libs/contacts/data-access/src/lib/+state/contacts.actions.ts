import { createAction, props } from '@ngrx/store';
import { Contact } from '../models/contact';

export enum ContactsActionTypes {
  LoadContacts = '[Contacts] Load Contacts',
  LoadContactsSuccess = '[Contacts] Load Contacts Success',
  LoadContactsFailure = '[Contacts] Load Contacts Failure',

  CreateContact = '[Contacts] Create Contact',
  CreateContactSuccess = '[Contacts] Create Contact Success',
  CreateContactFailure = '[Contacts] Create Contact Failure',

  DeleteContact = '[Contacts] Delete Contact',
  DeleteContactSuccess = '[Contacts] Delete Contact Success',
  DeleteContactFailure = '[Contacts] Delete Contacts Failure'
}

export const loadContacts = createAction(
  ContactsActionTypes.LoadContacts
);

export const loadContactsSuccess = createAction(
  ContactsActionTypes.LoadContactsSuccess,
  props<{ payload: Contact[] }>()
);

export const loadContactsFailure = createAction(
  ContactsActionTypes.LoadContactsFailure,
);

export const createContact = createAction(
  ContactsActionTypes.CreateContact,
  props<{ payload: Contact }>()
);

export const createContactSuccess = createAction(
  ContactsActionTypes.CreateContactSuccess,
  props<{ payload: Contact }>()
);

export const createContactFailure = createAction(
  ContactsActionTypes.CreateContactFailure
);

export const deleteContact = createAction(
  ContactsActionTypes.DeleteContact,
  props<{payload: string}>()
);

export const deleteContactSuccess = createAction(
  ContactsActionTypes.DeleteContactSuccess,
  props<{payload: string}>()
);

export const deleteContactFailure = createAction(
  ContactsActionTypes.DeleteContactFailure
);
