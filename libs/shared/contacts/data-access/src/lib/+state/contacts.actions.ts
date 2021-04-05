import { createAction, props } from '@ngrx/store';
import { Contact } from '@hcworkspace/data-models/contract-management-models';

export enum ContactsActionTypes {
  LoadContacts = '[Contacts] Load Contacts',
  LoadContactsSuccess = '[Contacts] Load Contacts Success',
  LoadContactsFailure = '[Contacts] Load Contacts Failure',

  SaveContact = '[Contacts] Save Contact',
  SaveContactSuccess = '[Contacts] Save Contact Success',
  SaveContactFailure = '[Contacts] Save Contact Failure',

  DeleteContact = '[Contacts] Delete Contact',
  DeleteContactSuccess = '[Contacts] Delete Contact Success',
  DeleteContactFailure = '[Contacts] Delete Contacts Failure',

  OpenPanel = '[Contacts] Open Panel',
  ClosePanel = '[Contacts] Close Panel',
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

export const saveContact = createAction(
  ContactsActionTypes.SaveContact,
  props<{ payload: Contact }>()
);

export const saveContactSuccess = createAction(
  ContactsActionTypes.SaveContactSuccess,
  props<{ payload: Contact }>()
);

export const saveContactFailure = createAction(
  ContactsActionTypes.SaveContactFailure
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

export const openPanel = createAction(
  ContactsActionTypes.OpenPanel
);

export const closePanel = createAction(
  ContactsActionTypes.ClosePanel
);
