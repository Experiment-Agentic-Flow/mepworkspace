import { ContactsState, ContactsPartialState } from "./contacts.reducer";

import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from "@angular/core/testing";
import { Store } from "@ngrx/store";
import { ContactsFacade } from "./contacts.facade";
import { of } from "rxjs";
import { contactsQuery } from "./contacts.selectors";

import { EMPTY } from 'rxjs';
import { Contact } from "../models/contact";
import * as contactsActions from './contacts.actions';

describe("ContactsFacade", () => {
  const initialState: ContactsState = {
    contacts: [],
    loadedContactsStatus: false,
    error: null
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

  it('contacts$ should return the contacts loaded', () => {
    const dummyContacts: Contact[] =
    [
      {"id": "2000", "firstName": "Errata", "lastName": "Impex", "email":"errataImpex@ei.ro", "company": null},
      {"id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email":"dummy.dummy@dummy.dummy", "company": "CovrigiSRL"}
    ];
    spyOn(store, 'select').and.callFake(selector => {
      if(selector === contactsQuery.getContacts) {
        return of(dummyContacts)
      }
      return EMPTY;
    });
    const facade = new ContactsFacade(store);
    let contacts = [];
    facade.contacts$.subscribe(receivedContacts => contacts = receivedContacts);
    expect(contacts).toEqual(dummyContacts);
  });

  it('loadedContacts$ should return true if contacts are loaded', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if(selector === contactsQuery.getLoadedContactsStatus) {
        return(of(true));
      }
      return EMPTY;
    });
    const facade = new ContactsFacade(store);
    let loadedContactsStatus;
    facade.loadedContactsStatus$.subscribe(receivedLoadedContactsStatus => loadedContactsStatus = receivedLoadedContactsStatus);
    expect(loadedContactsStatus).toEqual(true);
  });

  it('loadContacts should dispatch a LoadContacts action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new ContactsFacade(store);

    facade.loadContacts();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(contactsActions.loadContacts());
  });
});
