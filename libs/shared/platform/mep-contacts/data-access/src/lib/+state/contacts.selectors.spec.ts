import { contactsQuery } from './contacts.selectors';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

describe('Contacts Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contacts: {
        contacts: [],
        contactSaved: null,
        loadedContactsStatus: false,
        isBusy: false,
        isPanelOpen: false,
        alterActionContactStatus: false,
      },
    };
  });

  it('getContacts() should return the current loaded contacts', () => {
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
    storeState.contacts.contacts = dummyContacts;
    const result = contactsQuery.getContacts(storeState);
    expect(result).toEqual(dummyContacts);
  });

  it('getContactSaved should return the current saved contact', () => {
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
    storeState.contacts.contactSaved = contact;
    const result = contactsQuery.getContactSaved(storeState);
    expect(result).toEqual(contact);
  });

  it('getLoadedContactsStatus should return the current loaded contacts status', () => {
    storeState.contacts.loadedContactsStatus = true;
    const result = contactsQuery.getLoadedContactsStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatus should return the current operation status', () => {
    storeState.contacts.isBusy = true;
    const result = contactsQuery.getStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatusPanel should return the current panel status', () => {
    storeState.contacts.isPanelOpen = true;
    const result = contactsQuery.getStatusPanel(storeState);
    expect(result).toEqual(true);
  });

  it('getAlterActionContactStatus should return the current alter action status', () => {
    storeState.contacts.alterActionContactStatus = true;
    const result = contactsQuery.getAlterActionContactStatus(storeState);
    expect(result).toEqual(true);
  });
});
