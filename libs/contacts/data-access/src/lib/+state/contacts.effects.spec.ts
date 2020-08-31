import { HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import * as ContactsActions from './contacts.actions';
import { ContactsEffects } from './contacts.effects';
import { Contact } from '../models/contact';
import { ContactsService } from '../contacts.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from '@nrwl/nx/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

describe('Contacts effects', () => {
  let actions$: Observable<any>;
  let effects: ContactsEffects;
  let contactsService: jasmine.SpyObj<ContactsService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule
      ],
      providers: [
        ContactsEffects,
        provideMockActions(() => actions$), {
          provide: ContactsService,
          useValue: {
            getContacts: jasmine.createSpy(),
            createContact: jasmine.createSpy(),
            deleteContact: jasmine.createSpy()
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
          { "id": "2000", "firstName": "Errata", "lastName": "Impex", "email": "errataImpex@ei.ro", "company": null },
          { "id": "5000", "firstName": "Dummy", "lastName": "Dummy", "email": "dummy.dummy@dummy.dummy", "company": "CovrigiSRL" }
        ];

      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsSuccess({ payload: dummyContacts });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: dummyContacts });
      contactsService.getContacts.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContacts$).toBeObservable(expected);
    });

    it('should dispatch a load contacts failure action when the service returns an error', () => {
      const error = 'Network communication error';
      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contactsService.getContacts.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContacts$).toBeObservable(expected);
    });
  });

  describe("createContact$", () => {
    it('should dispatch a create contact success action when service returns observable of contact', () => {
      const contact: Contact = { id: 'a4f9g', firstName: 'Tim', lastName: 'Kevin', company: 'Accenture', email: 'tim.kevin@yahoo.com' };
      const action = ContactsActions.createContact({ payload: contact });
      const outcome = ContactsActions.createContactSuccess({ payload: contact });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: contact });
      contactsService.createContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.createContact$).toBeObservable(expected);
    });

    it('should dispatch a create contact failure action when service returns an error', () => {
      const error = 'Network communication error';
      const contact: Contact = { id: 'a4f9g', firstName: 'Tim', lastName: 'Kevin', company: 'Accenture', email: 'tim.kevin@yahoo.com' };
      const action = ContactsActions.createContact({ payload: contact });
      const outcome = ContactsActions.createContactFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contactsService.createContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.createContact$).toBeObservable(expected);
    });
  });

  describe('deleteContact$', () => {
    it('should dispatch a delete contact success action when service returns a no content response', () => {
      const contactId = "id";
      const action = ContactsActions.deleteContact({ payload: contactId });
      const outcome = ContactsActions.deleteContactSuccess({ payload: contactId });

      actions$ = hot('-a', {a: action});
      const response = cold('-a|', new HttpResponse({ status: 204, statusText: "No Content" }));
      contactsService.deleteContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
    });

    it('should dispatch a delete contact failure action when service returns an error', () => {
      const error = "Not Found";
      const action = ContactsActions.deleteContact({ payload: "id" });
      const outcome = ContactsActions.deleteContactFailure();

      actions$ = hot('-a', {a: action});
      const response = cold('-#|', {}, error);
      contactsService.deleteContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
    });
  });

  describe('operationSuccess$', () => {
    it('should redirect to contacts overview after CreateContactSuccess dispatched', () => {
      const contact: Contact = { id: 'a4f9g', firstName: 'Tim', lastName: 'Kevin', company: 'Accenture', email: 'tim.kevin@yahoo.com' };
      const action = ContactsActions.createContactSuccess({ payload: contact });

      actions$ = hot('-a', { a: action });

      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
    });

    it('should redirect to contacts overview after DeleteContactSuccess dispatched', () => {
      const action = ContactsActions.deleteContactSuccess({ payload: 'id' });

      actions$ = hot('-a', { a: action });

      const router = TestBed.get(Router);
      spyOn(router, 'navigate');

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
    });
  });

});
