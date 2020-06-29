import { ContactsState, contactsReducer } from "./contacts.reducer";
import { Contact } from "../models/contact";
import { ContactsActionTypes } from "./contacts.actions";
import { createAction, props } from '@ngrx/store';

describe("Contacts Reducer", () => {
  let initialState: ContactsState

  beforeEach(() => {
    initialState = {
      contacts: [],
      loadedContactsStatus: false,
      error: null
    }
  });

  it('LoadContactsSuccess - should load successul the contacts', () => {
    const dummyContacts: Contact[] =
    [
      {"id": "2000", "firstName": "Errata", "lastName": "Impex", "email":"errataImpex@ei.ro", "company": null},
      {"id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email":"dummy.dummy@dummy.dummy", "company": "CovrigiSRL"}
    ];
    const loadContactsSuccessAction = createAction(ContactsActionTypes.LoadContactsSuccess, props<{payload: Contact[]}>());

    const newState = contactsReducer(initialState, loadContactsSuccessAction({payload: dummyContacts}));

    expect(newState).toEqual({...initialState, contacts: dummyContacts, loadedContactsStatus: true})
  });

  it('LoadContactsFailure - should fail the load of contacts', () => {
    const error = new Error('Internal server error');
    const loadContactsFailureAction = createAction(ContactsActionTypes.LoadContactsFailure, props<{payload: string}>());

    const newState = contactsReducer(initialState, loadContactsFailureAction({payload: error.message}));
    expect(newState).toEqual({...initialState, loadedContactsStatus: false, error: error.message});
  });

});
