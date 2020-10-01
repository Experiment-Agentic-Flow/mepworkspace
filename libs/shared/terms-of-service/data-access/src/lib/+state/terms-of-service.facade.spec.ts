import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { TermsOfServiceFacade } from '../..';
import * as TermsActions from './terms-of-service.actions';
import { termsQuery } from './terms-of-service.selectors';
import { of, EMPTY } from 'rxjs';
import { StateService } from '../application-services/state.service';

describe('TermsOfServiceFacade', () => {
  const stateServiceStub = <any>{
    logout() {},
    featureTerms$: EMPTY,
    sku$: EMPTY,
    validAuthentication$: EMPTY
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TermsOfServiceFacade,
        {
          provide: StateService,
          useFactory: () => stateServiceStub
        },
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TermsOfServiceFacade);
    expect(subject).toBeTruthy();
  });

  it('should dispatch an action to get terms of service url', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    subject.getTermsOfService('sku');

    expect(mockStore.dispatch).toHaveBeenCalledWith(TermsActions.getTermsOfService('sku'));
  });

  it('should return the current terms of service download url', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === termsQuery.getTermsDownloadUrl) {
        return of('http://test-downloadUrl');
      }
      return EMPTY;
    });

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emits = [];
    subject.termsDownloadUrl$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual('http://test-downloadUrl');
  });

  it('should return if terms of service is loaded', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === termsQuery.isTermsLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emits = [];
    subject.isTermsLoaded$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual(true);
  });

  it('should return featureTerms$ from StateService', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureTerms$ = of(true);

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emit = [];
    subject.featureTerms$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return sku$ from StateService', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.sku$ = of('sku');

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emit = [];
    subject.sku$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual('sku');
  });

  it('should log out on logout', () => {
    const termsOfServiceFacade: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    const stateService = TestBed.inject(StateService);
    const spy = spyOn(stateService, 'logout');

    termsOfServiceFacade.logout();
    expect(spy).toHaveBeenCalled();
  });

  it('should return the terms of service', () => {
    const mockStore = TestBed.inject(Store);
    const terms = <any>{ id: 'id1', productSku: 'sku' };
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === termsQuery.getTermsOfService) {
        return of(terms);
      }
      return EMPTY;
    });

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emits = [];
    subject.termsOfService$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual(terms);
  });

  it('should return if terms of service were accepted', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'select').and.callFake(selector => {
      if (selector === termsQuery.getTermsAcceptedStatus) {
        return of(false);
      }
      return EMPTY;
    });

    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    const emits = [];
    subject.isTermsAccepted$.subscribe(result => emits.push(result));
    expect(emits[0]).toEqual(false);
  });

  it('should dispatch acceptTermsOfService action to set the accepted terms of service', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    subject.acceptTermsOfService(<any>{});

    expect(mockStore.dispatch).toHaveBeenCalledWith(TermsActions.acceptTermsOfService(<any>{}));
  });

  it('should dispatch getAcceptanceTermsStatus action to return if the latest terms were accepted', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject: TermsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    subject.getAcceptanceTermsStatus('sku');

    expect(mockStore.dispatch).toHaveBeenCalledWith(TermsActions.getAcceptanceTermsStatus('sku'));
  });
});
