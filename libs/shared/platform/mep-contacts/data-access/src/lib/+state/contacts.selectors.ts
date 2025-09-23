import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContactsState, CONTACTS_FEATURE_KEY } from './contacts.reducer';

const getContactsState = createFeatureSelector<ContactsState>(CONTACTS_FEATURE_KEY);
const getContacts = createSelector(getContactsState, (state) => state.contacts);
const getContactSaved = createSelector(getContactsState, (state) => state.contactSaved);
const getLoadedContactsStatus = createSelector(getContactsState, (state) => state.loadedContactsStatus);
const getStatus = createSelector(getContactsState, (state) => state.isBusy);
const getStatusPanel = createSelector(getContactsState, (state) => state.isPanelOpen);
const getAlterActionContactStatus = createSelector(getContactsState, (state) => state.alterActionContactStatus);

export const contactsQuery = {
  getContacts,
  getContactSaved,
  getLoadedContactsStatus,
  getStatus,
  getStatusPanel,
  getAlterActionContactStatus,
};
