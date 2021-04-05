import { contactsQuery } from './contacts.selectors';
import { Contact } from '@hcworkspace/data-models/contract-management-models';

describe('Contacts Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contacts: {
        contacts: [],
        loadedContactsStatus: false,
        isBusy: false,
        isPanelOpen: false,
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
});
