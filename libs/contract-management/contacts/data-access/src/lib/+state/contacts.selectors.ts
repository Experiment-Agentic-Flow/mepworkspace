import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ContactsState, CONTACTS_FEATURE_KEY } from "./contacts.reducer";

const getContactsState = createFeatureSelector<ContactsState>(CONTACTS_FEATURE_KEY);
const getError = createSelector(getContactsState, state => state.error);
const getContacts = createSelector(getContactsState, state => state.contacts);
const getLoadedContactsStatus = createSelector(getContactsState, state => state.loadedContactsStatus);

export const contactsQuery = {
  getError,
  getContacts,
  getLoadedContactsStatus
};
