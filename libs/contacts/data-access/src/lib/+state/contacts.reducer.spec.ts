import { ContactsState, contactsReducer } from "./contacts.reducer";
import { Contact } from "../models/contact";
import { ContactsActionTypes, deleteContactSuccess } from "./contacts.actions";
import { createAction, props } from '@ngrx/store';

describe("Contacts Reducer", () => {
  let initialState: ContactsState

  beforeEach(() => {
    initialState = {
      contacts: [],
      loadedContactsStatus: false
    }
  });

  it('LoadContactsSuccess - should load successfully the contacts', () => {
    const dummyContacts: Contact[] =
      [
        { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null },
        { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" }
      ];
    const loadContactsSuccessAction = createAction(ContactsActionTypes.LoadContactsSuccess, props<{ payload: Contact[] }>());

    const newState = contactsReducer(initialState, loadContactsSuccessAction({ payload: dummyContacts }));

    expect(newState).toEqual({ ...initialState, contacts: dummyContacts, loadedContactsStatus: true })
  });

  it('LoadContactsFailure - should fail the load of contacts', () => {
    const loadContactsFailureAction = createAction(ContactsActionTypes.LoadContactsFailure);

    const newState = contactsReducer(initialState, loadContactsFailureAction());
    expect(newState).toEqual({ ...initialState, loadedContactsStatus: false });
  });

  it('CreateContactSuccess - should update contacts list when the contact has been successfully created', () => {
    const contact: Contact = { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" };
    const createContactSuccessAction = createAction(ContactsActionTypes.CreateContactSuccess, props<{ payload: Contact }>());
    const updatedContactsList = [...initialState.contacts, contact];

    const newState = contactsReducer(initialState, createContactSuccessAction({ payload: contact }));

    expect(newState).toEqual({ ...initialState, contacts: updatedContactsList });
  });

  it('CreateContactSuccess - should update contacts list when contact has been successfully updated', () => {
    const contact: Contact = { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" };
    const createContactSuccessAction = createAction(ContactsActionTypes.CreateContactSuccess, props<{ payload: Contact }>());
    initialState.contacts.push(contact);

    contact.firstName ="__test__firstName"
    contact.company ="__test__company"

    const newState = contactsReducer(initialState, createContactSuccessAction({ payload: contact }));
    const updatedContactsList = initialState.contacts.map(item => (item.id === contact.id ? contact : item));

    expect(newState).toEqual({ ...initialState, contacts: updatedContactsList });
  });

  it('DeleteContactSuccess - should update the contact list when then contact has been successfuly deleted', () => {
    const contactToBeDeleted: Contact = { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null };
    const contactToPersist: Contact = { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" };
    const initialContacts: Contact[] =
    [
      contactToBeDeleted,
      contactToPersist
    ];
    const contactsAfterDelete = [
      contactToPersist
    ];
    initialState.contacts = initialContacts;

    const newState = contactsReducer(initialState, deleteContactSuccess( {payload: contactToBeDeleted.id }));

    expect(newState).toEqual({...initialState, contacts: contactsAfterDelete});
  });

});
