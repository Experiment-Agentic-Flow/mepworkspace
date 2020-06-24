import { contactsQuery } from "./contacts.selectors";
import { ContactOverview } from "@hcworkspace/contract-management/contacts/data-access";

describe("Contacts Selectors", () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      contacts: {
        contactsOverviews : [],
        loadedContactsOverviewsStatus: false,
        error: ''
      }
    }
  });

  it("getError() should return the current 'error' from state", () => {
    const errorMessage = 'Network error';
    storeState.contacts.error = errorMessage;
    const result = contactsQuery.getError(storeState);
    expect(result).toEqual(errorMessage);
  });

  it('getContactsOverviews() should return the current loaded contacts overview', () => {
    const dummyContactsOverviews: ContactOverview[] = [
      {"type":"Company","name":"ErrataImpex","email":"errataImpex@ei.ro","categories":["client","supplier"], "companies": null},
      {"companies":["trimble","stabiplan"],"type":"Person","name":"Dummy","email":"dummy.dummy@dummy.dummy","categories":["client","supplier"]}
    ];
    storeState.contacts.contactsOverviews = dummyContactsOverviews;
    const result = contactsQuery.getContactsOverviews(storeState);
    expect(result).toEqual(dummyContactsOverviews);
  });

  it('getLoadedContactsOverviewsStatus should return the current loaded contacts overviews status', () => {
    storeState.contacts.loadedContactsOverviewsStatus = true;
    const result = contactsQuery.getLoadedContactsOverviewsStatus(storeState);
    expect(result).toEqual(true);
  });
});
