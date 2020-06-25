import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ContactsState, CONTACTS_FEATURE_KEY } from "./contacts.reducer";

const getContactsState = createFeatureSelector<ContactsState>(CONTACTS_FEATURE_KEY);
const getError = createSelector(getContactsState, state => state.error);
const getContactsOverviews = createSelector(getContactsState, state => state.contactsOverviews);
const getLoadedContactsOverviewsStatus = createSelector(getContactsState, state => state.loadedContactsOverviewsStatus);

export const contactsQuery = {
  getError,
  getContactsOverviews,
  getLoadedContactsOverviewsStatus
};
