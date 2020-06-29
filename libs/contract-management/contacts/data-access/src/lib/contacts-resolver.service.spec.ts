import { TestBed } from "@angular/core/testing";
import { ContactsResolverService } from "./contacts-resolver.service";
import { ContactsFacade } from "./+state/contacts.facade";
import { Store, } from "@ngrx/store";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable } from 'rxjs';
import * as ContactsActions from './+state/contacts.actions';
import { hot } from "jasmine-marbles";


describe('EstimatesResolverService', () => {

  let actions$: Observable<any> = <any> { };
  let subject: ContactsResolverService;

  beforeEach(() => {
    const contactsFacade: ContactsFacade = <any>{
      loadContacts() {},
      get loadedContactsStatus$() { return; }
    };
    const storeStub = {
      dispatch() {}
    };

    TestBed.configureTestingModule({
      providers: [
        ContactsResolverService,
        {provide: ContactsFacade, useFactory: () => contactsFacade },
        {provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
    subject = TestBed.get(ContactsResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load a list of contacts', () => {
    const contactsFacade = TestBed.get(ContactsFacade);
    const contactsFacadeSpy = spyOn(contactsFacade, 'loadContacts').and.callFake(() => {});

    const contactsLoaded = ContactsActions.loadContactsSuccess({payload: []});
    actions$ = hot('a', {a: contactsLoaded});

    spyOnProperty(contactsFacade, 'loadedContactsStatus$').and.returnValue(hot('-bc', {b: false, c: true}));
    const expected$ = hot('--(d|))', {d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error loading contacts', () => {
    const contactsFacade = TestBed.get(ContactsFacade);
    const contactsFacadeSpy = spyOn(contactsFacade, 'loadContacts').and.callFake(() => {});

    const contactsLoadError = ContactsActions.loadContactsFailure({payload: 'error'});
    actions$ = hot('a', { a: contactsLoadError });

    const expected$ = hot('#', null, contactsLoadError);

    expect(subject.resolve(<any> {}, <any>{})).toBeObservable(expected$);
    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

});
