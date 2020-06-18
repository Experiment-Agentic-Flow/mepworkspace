import { createFeatureSelector, createSelector } from "@ngrx/store";
import { ContactsState, CONTACTS_FEATURE_KEY } from "./contacts.reducer";

const getContactsState = createFeatureSelector<ContactsState>(CONTACTS_FEATURE_KEY);
const getError = createSelector(getContactsState, state => state.error);
const getContactsOverviews = createSelector(getContactsState, state => state.contactsOverviews);

export const contactsQuery = {
  getError,
  getContactsOverviews
};
