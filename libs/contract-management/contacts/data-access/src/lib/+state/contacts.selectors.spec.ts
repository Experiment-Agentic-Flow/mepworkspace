import { contactsQuery } from "./contacts.selectors";
import { Contact } from "../models/contact";

describe("Contacts Selectors", () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contacts: {
        contacts : [],
        loadedContactsStatus: false,
        error: null
      }
    }
  });

  it("getError() should return the current 'error' from state", () => {
    const errorMessage = 'Network error';
    storeState.contacts.error = errorMessage;
    const result = contactsQuery.getError(storeState);
    expect(result).toEqual(errorMessage);
  });

  it('getContacts() should return the current loaded contacts', () => {
    const dummyContacts: Contact[] =
    [
      {"id": "2000", "firstName": "Errata", "lastName": "Impex", "email":"errataImpex@ei.ro", "company": null},
      {"id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email":"dummy.dummy@dummy.dummy", "company": "CovrigiSRL"}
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
});
