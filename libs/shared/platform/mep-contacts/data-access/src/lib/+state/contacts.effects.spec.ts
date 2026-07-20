import { HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import * as ContactsActions from './contacts.actions';
import { ContactsEffects } from './contacts.effects';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactsService } from '../contacts.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from 'jest-marbles';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { ContactsFacade } from './contacts.facade';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

describe('Contacts effects', () => {
  let actions$;
  let effects: ContactsEffects;

  beforeEach(() => {
    const toastServiceStub = <ToastService>{
      error(message: string) {},
    };

    const contactsFacadeStub = <ContactsFacade>{
      get contacts$() {
        return of([]);
      },
      get loadedContactsStatus$() {
        return of(false);
      },
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ContactsEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions$),
        {
          provide: ContactsService,
          useValue: {
            getContacts: jest.fn(),
            saveContact: jest.fn(),
            deleteContact: jest.fn(),
          },
        },
        { provide: ContactsFacade, useFactory: () => contactsFacadeStub },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('loadContacts$', () => {
    it('should dispatch an action which contains a list of contacts as payload when the service returns an observable of contacts', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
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
      jest.spyOn(contactsService, 'getContacts').mockReturnValue(response);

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
      jest.spyOn(contactsFacade, 'contacts$', 'get').mockReturnValue(hot('-a', { a: dummyContacts }));
      jest.spyOn(contactsFacade, 'loadedContactsStatus$', 'get').mockReturnValue(hot('-a', { a: true }));

      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
      actions$ = hot('--a', { a: action });
      const expected = cold('--b', { b: outcome });

      expect(effects.loadContacts$).toBeObservable(expected);
      expect(actions$).toSatisfyOnFlush(() => {
        expect(contactsService.getContacts).not.toHaveBeenCalled();
      });
    });

    it('should dispatch a load contacts failure action when the service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
      const error = 'Network communication error';
      const action = ContactsActions.loadContacts();
      const outcome = ContactsActions.loadContactsFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      jest.spyOn(contactsService, 'getContacts').mockReturnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.loadContacts$).toBeObservable(expected);
      expect(actions$).toSatisfyOnFlush(() => {
        expect(toastSpy).toHaveBeenCalledTimes(1);
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('saveContact$', () => {
    it('should dispatch a save contact success action when service returns observable of contact', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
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
      jest.spyOn(contactsService, 'saveContact').mockReturnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.saveContact$).toBeObservable(expected);
    });

    it('should dispatch a save contact failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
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
      jest.spyOn(contactsService, 'saveContact').mockReturnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.saveContact$).toBeObservable(expected);
      expect(actions$).toSatisfyOnFlush(() => {
        expect(toastSpy).toHaveBeenCalledTimes(1);
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('deleteContact$', () => {
    it('should dispatch a delete contact success action when service returns a no content response', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
      const contactId = 'id';
      const action = ContactsActions.deleteContact({ payload: contactId });
      const outcome = ContactsActions.deleteContactSuccess({ payload: contactId });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', new HttpResponse({ status: 204, statusText: 'No Content' }));
      jest.spyOn(contactsService, 'deleteContact').mockReturnValue(response);

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
    });

    it('should dispatch a delete contact failure action when service returns an error and notify the user', () => {
      effects = TestBed.inject(ContactsEffects);
      const contactsService = TestBed.inject(ContactsService);
      const error = 'Not Found';
      const action = ContactsActions.deleteContact({ payload: 'id' });
      const outcome = ContactsActions.deleteContactFailure();

      actions$ = hot('-a', { a: action });
      const response = cold('-#|', {}, error);
      jest.spyOn(contactsService, 'deleteContact').mockReturnValue(response);

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate');

      const expected = cold('--b', { b: outcome });
      expect(effects.deleteContact$).toBeObservable(expected);
      expect(actions$).toSatisfyOnFlush(() => {
        expect(toastSpy).toHaveBeenCalledTimes(1);
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('operationSuccess$', () => {
    it('should redirect to contacts overview after SaveContactSuccess dispatched when not using contacts on a popup', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      jest.spyOn(router, 'url', 'get').mockReturnValue('/contacts/details');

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
      expect(actions$).toSatisfyOnFlush(() => {
        expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
      });
    });

    it('should not redirect to contacts overview after SaveContactSuccess dispatched when creating contact on the fly', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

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
      expect(actions$).toSatisfyOnFlush(() => {
        expect(router.navigate).not.toHaveBeenCalled();
      });
    });

    it('should redirect to contacts overview after DeleteContactSuccess dispatched when not using contacts on a popup', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');
      jest.spyOn(router, 'url', 'get').mockReturnValue('/contacts/details');

      effects = TestBed.inject(ContactsEffects);
      const action = ContactsActions.deleteContactSuccess({ payload: 'id' });

      actions$ = hot('-a', { a: action });

      expect(effects.operationSuccess$).toBeObservable(actions$);
      expect(actions$).toSatisfyOnFlush(() => {
        expect(router.navigate).toHaveBeenCalledWith(['/contacts']);
      });
    });
  });
});
