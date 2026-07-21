import { TestBed } from '@angular/core/testing';
import { ContactsResolverService } from './contacts-resolver.service';
import { ContactsFacade } from './+state/contacts.facade';
import { Action, Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { Subject, BehaviorSubject, of } from 'rxjs';
import * as ContactsActions from './+state/contacts.actions';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

describe('ContactsResolverService', () => {
  let actions$: Subject<Action>;

  beforeEach(() => {
    actions$ = new Subject();
    const contactsFacade: ContactsFacade = <any>{
      loadContacts() {},
      loadedContactsStatus$: new BehaviorSubject(false),
    };
    const storeStub = {
      dispatch() {},
    };

    TestBed.configureTestingModule({
      providers: [
        ContactsResolverService,
        { provide: ContactsFacade, useFactory: () => contactsFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const contactsResolverService: ContactsResolverService = TestBed.inject(ContactsResolverService);
    expect(contactsResolverService).toBeTruthy();
  });

  it('should call loadContacts() if contacts are not loaded', () => {
    const contactsResolverService: ContactsResolverService = TestBed.inject(ContactsResolverService);
    const contactsFacadeStub = TestBed.inject(ContactsFacade);
    contactsFacadeStub.loadedContactsStatus$ = of(false);
    const contactsFacadeSpy = jest.spyOn(contactsFacadeStub, 'loadContacts').mockImplementation(() => {});

    contactsResolverService.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{});

    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should provide true on load contacts successful', () => {
    const contactsResolverService: ContactsResolverService = TestBed.inject(ContactsResolverService);
    const contactsFacadeStub = TestBed.inject(ContactsFacade);
    let hasLoaded = false;
    contactsResolverService
      .resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{})
      .subscribe(() => (hasLoaded = true));

    actions$.next(ContactsActions.loadContactsSuccess({ payload: [] }));
    (contactsFacadeStub.loadedContactsStatus$ as BehaviorSubject<boolean>).next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load contacts failure', () => {
    const contactsResolverService: ContactsResolverService = TestBed.inject(ContactsResolverService);
    let hasError = false;
    contactsResolverService.resolve(<ActivatedRouteSnapshot>{}, <RouterStateSnapshot>{}).subscribe(
      () => {},
      () => (hasError = true)
    );

    actions$.next(ContactsActions.loadContactsFailure());

    expect(hasError).toEqual(true);
  });
});
