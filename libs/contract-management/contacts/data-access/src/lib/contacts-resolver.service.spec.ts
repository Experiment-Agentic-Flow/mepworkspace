import { TestBed } from "@angular/core/testing";
import { ContactsResolverService } from "./contacts-resolver.service";
import { ContactsFacade } from "./+state/contacts.facade";
import { Store, } from "@ngrx/store";
import { provideMockActions } from "@ngrx/effects/testing";
import { Observable } from 'rxjs';
import * as contactsActions from './+state/contacts.actions';
import { hot } from "jasmine-marbles";


describe('EstimatesResolverService', () => {

  let actions$: Observable<any> = <any> { };
  let subject: ContactsResolverService;

  beforeEach(() => {
    const contactsFacade: ContactsFacade = <any>{
      loadContactsOverviews() {},
      get loadedContactsOverviewsStatus$() { return; }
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

  it('should load a list of contacts overviews', () => {
    const contactsFacade = TestBed.get(ContactsFacade);
    const contactsFacadeSpy = spyOn(contactsFacade, 'loadContactsOverviews').and.callFake(() => {});

    const contactsOverviewsLoaded = contactsActions.loadContactsOverviewsSuccess({payload: []});
    actions$ = hot('a', {a: contactsOverviewsLoaded});

    spyOnProperty(contactsFacade, 'loadedContactsOverviewsStatus$').and.returnValue(hot('-bc', {b: false, c: true}));
    const expected$ = hot('--(d|))', {d: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error loading contacts overviews', () => {
    const contactsFacade = TestBed.get(ContactsFacade);
    const contactsFacadeSpy = spyOn(contactsFacade, 'loadContactsOverviews').and.callFake(() => {});

    const contactsOverviewLoadError = contactsActions.loadContactsOverviewFailure({payload: 'error'});
    actions$ = hot('a', { a: contactsOverviewLoadError });

    const expected$ = hot('#', null, contactsOverviewLoadError);

    expect(subject.resolve(<any> {}, <any>{})).toBeObservable(expected$);
    expect(contactsFacadeSpy).toHaveBeenCalledTimes(1);
  });

});
