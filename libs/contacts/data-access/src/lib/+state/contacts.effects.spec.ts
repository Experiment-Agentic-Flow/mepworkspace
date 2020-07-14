import { Observable } from 'rxjs';
import * as ContactsActions from './contacts.actions';
import { ContactsEffects } from './contacts.effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from '@nrwl/nx/testing';

describe('Contacts effects', () => {
  let actions$: Observable<any>;
  let effects: ContactsEffects;
  let contactsService: jasmine.SpyObj<ContactsService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContactsEffects,
        provideMockActions(() => actions$), {
          provide: ContactsService,
          useValue: {
            getContacts: jasmine.createSpy()
          }
        }
      ]
    });
    effects = TestBed.get(ContactsEffects);
    contactsService = TestBed.get(ContactsService);
  });

  describe("loadContacts$", () => {
    it('should dispatch an action which contains a list of contacts as payload when the service returns an observable of contacts', () => {
      const dummyContacts: Contact[] =
      [
        {"id": "2000", "firstName": "Errata", "lastName": "Impex", "email":"errataImpex@ei.ro", "company": null},
        {"id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email":"dummy.dummy@dummy.dummy", "company": "CovrigiSRL"}
      ];

      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsSuccess({payload: dummyContacts});

      actions$ = hot('-a', {a: action});
      const response = cold('-a|', {a: dummyContacts });
      contactsService.getContacts.and.returnValue(response);

      const expected = cold('--b', {b: outcome});
      expect(effects.loadContacts$).toBeObservable(expected);
    });

    it('should dispatch a load contacts failure action when the service returns an error', () => {
      const error = 'Network communication error';
      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsFailure();

      actions$ = hot('-a', {a: action});
      const response = cold('-#|', {}, error);
      contactsService.getContacts.and.returnValue(response);

      const expected = cold('--b', {b:outcome});
      expect(effects.loadContacts$).toBeObservable(expected);
    });
  });
});
