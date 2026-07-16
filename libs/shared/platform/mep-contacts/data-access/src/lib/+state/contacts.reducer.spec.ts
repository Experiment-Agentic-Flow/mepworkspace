import { ContactsState, contactsReducer } from './contacts.reducer';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsActionTypes, deleteContactSuccess } from './contacts.actions';
import { createAction, props } from '@ngrx/store';

describe('Contacts Reducer', () => {
  let initialState: ContactsState;

  beforeEach(() => {
    initialState = {
      contacts: [],
      contactSaved: null,
      loadedContactsStatus: false,
      isBusy: false,
      isPanelOpen: false,
      alterActionContactStatus: false,
    };
  });

  it('LoadContactsSuccess - should load successfully the contacts and set contactSaved to null', () => {
    const dummyContacts: Contact[] = [
      {
        id: '2000',
        firstName: 'Errata',
        lastName: 'Impex',
        email: 'errataImpex@ei.ro',
        phoneNumber: '',
        company: null,
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      },
      {
        id: '5000',
        firstName: 'Dummy',
        lastName: 'Dummy',
        email: 'dummy.dummy@dummy.dummy',
        phoneNumber: '',
        company: 'CovrigiSRL',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      },
    ];
    const loadContactsSuccessAction = createAction(
      ContactsActionTypes.LoadContactsSuccess,
      props<{ payload: Contact[] }>()
    );

    initialState.contactSaved = dummyContacts[0];

    const newState = contactsReducer(initialState, loadContactsSuccessAction({ payload: dummyContacts }));

    expect(newState).toEqual({
      ...initialState,
      contacts: dummyContacts,
      contactSaved: null,
      loadedContactsStatus: true,
    });
  });

  it('LoadContactsFailure - should fail the load of contacts', () => {
    const loadContactsFailureAction = createAction(ContactsActionTypes.LoadContactsFailure);

    const newState = contactsReducer(initialState, loadContactsFailureAction());
    expect(newState).toEqual({ ...initialState, loadedContactsStatus: false });
  });

  it('SaveContactSuccess - should update contacts list when the contact has been successfully created', () => {
    initialState.isBusy = true;
    const contact: Contact = {
      id: '5000',
      firstName: 'Dummy',
      lastName: 'Dummy',
      email: 'dummy.dummy@dummy.dummy',
      phoneNumber: '123',
      company: 'CovrigiSRL',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const saveContactSuccessAction = createAction(
      ContactsActionTypes.SaveContactSuccess,
      props<{ payload: Contact }>()
    );
    const updatedContactsList = [...initialState.contacts, contact];

    const newState = contactsReducer(initialState, saveContactSuccessAction({ payload: contact }));

    expect(newState).toEqual({
      ...initialState,
      contacts: updatedContactsList,
      contactSaved: contact,
      isBusy: false,
      isPanelOpen: false,
      alterActionContactStatus: true,
    });
  });

  it('SaveContactSuccess - should update contacts list when contact has been successfully updated', () => {
    initialState.isBusy = true;
    const contact: Contact = {
      id: '5000',
      firstName: 'Dummy',
      lastName: 'Dummy',
      email: 'dummy.dummy@dummy.dummy',
      phoneNumber: '123',
      company: 'CovrigiSRL',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const contactNotUpdated: Contact = {
      id: '6000',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@gmail.com',
      phoneNumber: '123',
      company: 'Tremend',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const saveContactSuccessAction = createAction(
      ContactsActionTypes.SaveContactSuccess,
      props<{ payload: Contact }>()
    );
    initialState.contacts.push(contact);
    initialState.contacts.push(contactNotUpdated);

    contact.firstName = '__test__firstName';
    contact.company = '__test__company';

    const newState = contactsReducer(initialState, saveContactSuccessAction({ payload: contact }));
    const updatedContactsList = initialState.contacts.map((item) => (item.id === contact.id ? contact : item));

    expect(newState).toEqual({
      ...initialState,
      contacts: updatedContactsList,
      contactSaved: contact,
      isBusy: false,
      alterActionContactStatus: true,
    });
  });

  it('SaveContact - should update status to busy and panel status to open', () => {
    const saveContactAction = createAction(ContactsActionTypes.SaveContact);

    const newState = contactsReducer(initialState, saveContactAction);

    expect(newState).toEqual({ ...initialState, isBusy: true, isPanelOpen: true });
  });

  it('SaveContactFailure - should put the busy status on false', () => {
    initialState.isBusy = true;
    const saveContactAction = createAction(ContactsActionTypes.SaveContactFailure);

    const newState = contactsReducer(initialState, saveContactAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
  });

  it('SaveContactFailure - should update panel status to open', () => {
    const saveContactFailureAction = createAction(ContactsActionTypes.SaveContactFailure);

    const newState = contactsReducer(initialState, saveContactFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false, isPanelOpen: true });
  });

  it('DeleteContactSuccess - should update the contact list when then contact has been successfuly deleted', () => {
    const contactToBeDeleted: Contact = {
      id: '2000',
      firstName: 'Errata',
      lastName: 'Impex',
      email: 'errataImpex@ei.ro',
      phoneNumber: '',
      company: null,
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const contactToPersist: Contact = {
      id: '5000',
      firstName: 'Dummy',
      lastName: 'Dummy',
      email: 'dummy.dummy@dummy.dummy',
      phoneNumber: '',
      company: 'CovrigiSRL',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    const initialContacts: Contact[] = [contactToBeDeleted, contactToPersist];
    const contactsAfterDelete = [contactToPersist];
    initialState.isBusy = true;
    initialState.contacts = initialContacts;
    initialState.alterActionContactStatus = false;

    const newState = contactsReducer(initialState, deleteContactSuccess({ payload: contactToBeDeleted.id }));

    expect(newState).toEqual({
      ...initialState,
      contacts: contactsAfterDelete,
      isBusy: false,
      alterActionContactStatus: true,
    });
  });

  it('DeleteContactSuccess - should not update the contacts list when the contact id to be deleted has not been found.', () => {
    const contact: Contact = {
      id: '2000',
      firstName: 'Errata',
      lastName: 'Impex',
      email: 'errataImpex@ei.ro',
      phoneNumber: '',
      company: null,
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    initialState.isBusy = true;
    initialState.alterActionContactStatus = false;
    initialState.contacts = [contact];

    const newState = contactsReducer(initialState, deleteContactSuccess({ payload: contact.id + 1 }));

    expect(newState).toEqual({
      ...initialState,
      contacts: [contact],
      isBusy: false,
      alterActionContactStatus: true,
    });
  });

  it('DeleteContact - should update status to busy', () => {
    const deleteContactAction = createAction(ContactsActionTypes.DeleteContact);

    const newState = contactsReducer(initialState, deleteContactAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('DeleteContactFailure - should put the busy status on false', () => {
    initialState.isBusy = true;
    const deleteContactAction = createAction(ContactsActionTypes.DeleteContactFailure);

    const newState = contactsReducer(initialState, deleteContactAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
  });

  it('OpenPanel - should put the panel status on true', () => {
    initialState.isPanelOpen = false;
    const openPanelAction = createAction(ContactsActionTypes.OpenPanel);

    const newState = contactsReducer(initialState, openPanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('ClosePanel - should put the panel status on false', () => {
    initialState.isPanelOpen = true;
    const closePanelAction = createAction(ContactsActionTypes.ClosePanel);

    const newState = contactsReducer(initialState, closePanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: false });
  });

  it('ClosePanel - should set contactSaved to null', () => {
    const contact: Contact = {
      id: '2000',
      firstName: 'Errata',
      lastName: 'Impex',
      email: 'errataImpex@ei.ro',
      phoneNumber: '',
      company: null,
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
    initialState.isPanelOpen = true;
    initialState.contactSaved = contact;
    const closePanelAction = createAction(ContactsActionTypes.ClosePanel);

    const newState = contactsReducer(initialState, closePanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: false, contactSaved: null });
  });
});
