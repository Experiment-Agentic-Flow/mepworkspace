import { ContactsState, ContactsPartialState } from "./contacts.reducer";

import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { ContactsFacade } from "./contacts.facade";
import { of } from "rxjs";
import { contactsQuery } from "./contacts.selectors";

import { EMPTY } from 'rxjs';
import { ContactOverview } from "@hcworkspace/contract-management/contacts/data-access";
import * as contactsActions from './contacts.actions';

describe("ContactsFacade", () => {
  const initialState: ContactsState = {
    contactsOverviews: [],
    loadedContactsOverviewsStatus: false,
    error: ''
  };

  let store: MockStore<ContactsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ContactsFacade,
        provideMockStore({
          initialState
        })
      ]
    });
    store = TestBed.get(Store);
  });

  it('error$ should return error message if there is any error set', () => {
    const errorToReturn = 'Network error';
    spyOn(store, 'select').and.callFake(selector => {
      if(selector === contactsQuery.getError) {
        return of(errorToReturn);
      }
      return EMPTY;
    });
    const facade = new ContactsFacade(store);
    let error = '';
    facade.error$.subscribe(receivedError => error = receivedError);
    expect(error).toEqual(errorToReturn);
  });

  it('contactsOverviews$ should return the contacts overview loaded', () => {
    const dummyContactOverviews: ContactOverview[] =
    [
      {"type":"Company","name":"ErrataImpex","email":"errataImpex@ei.ro","categories":["client","supplier"], "companies": null},
      {"companies":["trimble","stabiplan"],"type":"Person","name":"Dummy","email":"dummy.dummy@dummy.dummy","categories":["client","supplier"]}
    ];
    spyOn(store, 'select').and.callFake(selector => {
      if(selector === contactsQuery.getContactsOverviews) {
        return of(dummyContactOverviews)
      }
      return EMPTY;
    });
    const facade = new ContactsFacade(store);
    let contactsOverviews = [];
    facade.contactsOverviews$.subscribe(receivedContactsOverviews => contactsOverviews = receivedContactsOverviews);
    expect(contactsOverviews).toEqual(dummyContactOverviews);
  });

  it('loadedContactsOverviews$ should return true if contacts overview are loaded', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if(selector === contactsQuery.getLoadedContactsOverviewsStatus) {
        return(of(true));
      }
      return EMPTY;
    });
    const facade = new ContactsFacade(store);
    let loadedContactsOverviewsStatus;
    facade.loadedContactsOverviewsStatus$.subscribe(receivedLoadedContactsOverviewsStatus => loadedContactsOverviewsStatus = receivedLoadedContactsOverviewsStatus);
    expect(loadedContactsOverviewsStatus).toEqual(true);
  });

  it('loadContactsOverviews should dispatch a LoadContactsOverviews action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ContactsFacade(store);

    facade.loadContactsOverviews();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(contactsActions.loadContactsOverviews());
  });
});
