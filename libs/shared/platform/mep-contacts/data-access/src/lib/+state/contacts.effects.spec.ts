import { HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import * as ContactsActions from './contacts.actions';
import { ContactsEffects } from './contacts.effects';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsService } from '../contacts.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from 'jasmine-marbles';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { ContactsFacade } from './contacts.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';

describe('Contacts effects', () => {
  let actions$;
  let effects: ContactsEffects;
  let contactsService: jasmine.SpyObj<ContactsService>;

  const toastServiceStub = <any>{
    error(message: string) {},
  };

  const contactsFacadeStub = <any>{
    get contacts$() {
      return of([]);
    },
    get loadedContactsStatus$() {
      return of(false);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        ContactsEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions$),
        {
          provide: ContactsService,
          useValue: {
            getContacts: jasmine.createSpy(),
            saveContact: jasmine.createSpy(),
            deleteContact: jasmine.createSpy(),
          },
        },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub },
      ],
    });
  });

  describe('loadContacts$', () => {
    it('should dispatch an action which contains a list of contacts as payload when the service returns an observable of contacts', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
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

      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsSuccess({ payload: dummyContacts });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: dummyContacts });
      contactsService.getContacts.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContacts$).toBeObservable(expected);
    });

    it('should dispatch an action which contains a list of contacts as payload when the store has contacts loaded', () => {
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

      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsSuccess({ payload: dummyContacts });

      const contactsFacade = TestBed.inject(ContactsFacade);
      spyOnProperty(contactsFacade, 'contacts$').and.returnValue(hot('-a', { a: dummyContacts }));
      spyOnProperty(contactsFacade, 'loadedContactsStatus$').and.returnValue(hot('-a', { a: true }));

      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      actions$ = hot('--a', { a: action });
      const expected = cold('--b', { b: outcome });

      expect(effects.loadContacts$).toBeObservable(expected);
      expect(contactsService.getContacts).not.toHaveBeenCalled();
    });

    it('should dispatch a load contacts failure action when the service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      const error = 'Network communication error';
      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contactsService.getContacts.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContacts$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveContact$', () => {
    it('should dispatch a save contact success action when service returns observable of contact', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      const contact: Contact = {
        id: 'a4f9g',
        firstName: 'Tim',
        lastName: 'Kevin',
        company: 'Accenture',
        email: 'tim.kevin@yahoo.com',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const action = ContactsActions.saveContact({ payload: contact });
      const outcome = ContactsActions.saveContactSuccess({ payload: contact });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: contact });
      contactsService.saveContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.saveContact$).toBeObservable(expected);
    });

    it('should dispatch a save contact failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      const error = 'Network communication error';
      const contact: Contact = {
        id: 'a4f9g',
        firstName: 'Tim',
        lastName: 'Kevin',
        company: 'Accenture',
        email: 'tim.kevin@yahoo.com',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const action = ContactsActions.saveContact({ payload: contact });
      const outcome = ContactsActions.saveContactFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contactsService.saveContact.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.saveContact$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteContact$', () => {
    it('should dispatch a delete contact success action when service returns a no content response', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      const contactId = 'id';
      const action = ContactsActions.deleteContact({ payload: contactId });
      const outcome = ContactsActions.deleteContactSuccess({ payload: contactId });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', new HttpResponse({ status: 204, statusText: 'No Content' }));
      contactsService.deleteContact.and.returnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
    });

    it('should dispatch a delete contact failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      contactsService = TestBed.inject(ContactsService) as jasmine.SpyObj<ContactsService>;
      const error = 'Not Found';
      const action = ContactsActions.deleteContact({ payload: 'id' });
      const outcome = ContactsActions.deleteContactFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      contactsService.deleteContact.and.returnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('operationSuccess$', () => {
    it('should redirect to contacts overview after SaveContactSuccess dispatched when not using contacts on a popup', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/contacts/details');

      effects = TestBed.inject(ContactsEffects);
      const contact: Contact = {
        id: 'a4f9g',
        firstName: 'Tim',
        lastName: 'Kevin',
        company: 'Accenture',
        email: 'tim.kevin@yahoo.com',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const action = ContactsActions.saveContactSuccess({ payload: contact });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
    });

    it('should not redirect to contacts overview after SaveContactSuccess dispatched when creating contact on the fly', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      effects = TestBed.inject(ContactsEffects);
      const contact: Contact = {
        id: 'a4f9g',
        firstName: 'Tim',
        lastName: 'Kevin',
        company: 'Accenture',
        email: 'tim.kevin@yahoo.com',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };
      const action = ContactsActions.saveContactSuccess({ payload: contact });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should redirect to contacts overview after DeleteContactSuccess dispatched when not using contacts on a popup', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/contacts/details');

      effects = TestBed.inject(ContactsEffects);
      const action = ContactsActions.deleteContactSuccess({ payload: 'id' });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
    });
  });
});
