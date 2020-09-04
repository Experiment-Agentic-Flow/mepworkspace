import { TestBed } from "@angular/core/testing";
import { ContactsResolverService } from "./contacts-resolver.service";
import { ContactsFacade } from "./+state/contacts.facade";
import { Store, } from "@ngrx/store";
import { provideMockActions } from "@ngrx/effects/testing";
import { Subject, BehaviorSubject, of } from 'rxjs';
import * as ContactsActions from './+state/contacts.actions';


describe('EstimatesResolverService', () => {

  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const contactsFacade: ContactsFacade = <any>{
      loadContacts() { },
      loadedContactsStatus$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() { }
    };

    TestBed.configureTestingModule({
      providers: [
        ContactsResolverService,
        {provide: ContactsFacade, useFactory: () => contactsFacade },
        {provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const contactsResolverService: ContactsResolverService = TestBed.get(ContactsResolverService);
    expect(contactsResolverService).toBeTruthy();
  });

  it('should call loadContacts() if contacts are not loaded', () => {
    const contactsResolverService = TestBed.get(ContactsResolverService);
    const contactsFacadeStub = TestBed.get(ContactsFacade);
    (contactsFacadeStub as any).loadedContactsStatus$ = of(false);
    const contactsFacadeSpy = spyOn(contactsFacadeStub, 'loadContacts').and.callFake(() => {});

    contactsResolverService.resolve();

    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should not call loadContacts() if contacts are loaded', () => {
    const contactsResolverService = TestBed.get(ContactsResolverService);
    const contactsFacadeStub = TestBed.get(ContactsFacade);
    (contactsFacadeStub as any).loadedContactsStatus$ = of(true);
    const contactsFacadeSpy = spyOn(contactsFacadeStub, 'loadContacts').and.callFake(() => {});

    contactsResolverService.resolve();

    expect(contactsFacadeSpy).not.toHaveBeenCalled();
  });


  it('should provide true on load contacts successful', () => {
    const contactsResolverService = TestBed.get(ContactsResolverService);
    const contactsFacadeStub = TestBed.get(ContactsFacade);
    let hasLoaded = false;
    contactsResolverService.resolve().subscribe(() => hasLoaded = true);

    actions$.next(ContactsActions.loadContactsSuccess({payload: []}));
    contactsFacadeStub.loadedContactsStatus$.next(true);

    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on load contacts failure', () => {
    const contactsResolverService = TestBed.get(ContactsResolverService);
    let hasError = false;
    contactsResolverService.resolve().subscribe(
      () => { },
      () => hasError = true
    );

    actions$.next(ContactsActions.loadContactsFailure());

    expect(hasError).toEqual(true);
  });

});
