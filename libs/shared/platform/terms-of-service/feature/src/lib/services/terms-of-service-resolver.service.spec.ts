import { TestBed } from '@angular/core/testing';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import {
  TermsOfServiceFacade,
  loadTermsSuccess,
  termsError,
} from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
import { TermsOfServiceResolverService } from './terms-of-service-resolver.service';

describe('Terms Of Service Resolver Service', () => {
  let subject: TermsOfServiceResolverService;
  let actions$: Observable<any> = <any>{};
  let customerApiStub: { sku$: Observable<string | null> };

  beforeEach(() => {
    const termsOfServiceFacade: TermsOfServiceFacade = <any>{
      getTermsOfService: jest.fn(),
      get isTermsLoaded$() {
        return;
      },
    };
    const storeStub = {
      dispatch() {},
    };

    customerApiStub = { sku$: hot('-x', { x: null }) };

    TestBed.configureTestingModule({
      providers: [
        TermsOfServiceResolverService,
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacade },
        { provide: Store, useFactory: () => storeStub },
        { provide: CustomerApi, useValue: customerApiStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject).toBeTruthy();
  });

  it('should load terms by sku with getTermsByCommonTag defaulting to true when route param not set', () => {
    const sku = 'sku';
    const getTermsByCommonTag = true;

    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);

    customerApiStub.sku$ = hot('-a', { a: sku });

    const termsOfServiceFacadeSpy = jest.spyOn(termsOfServiceFacade, 'getTermsOfService');

    actions$ = hot('b', { b: loadTermsSuccess });

    jest.spyOn(termsOfServiceFacade, 'isTermsLoaded$', 'get').mockReturnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('--(e|)', { e: true });

    subject = TestBed.inject(TermsOfServiceResolverService);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalledWith(sku, getTermsByCommonTag);
  });

  it('should load terms by sku honoring route data getTermsByCommonTag value', () => {
    const sku = 'sku';
    const getTermsByCommonTag = false;
    const route = <any>{ data: { getTermsByCommonTag } };

    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    customerApiStub.sku$ = hot('-a', { a: sku });
    const termsOfServiceFacadeSpy = jest.spyOn(termsOfServiceFacade, 'getTermsOfService');

    actions$ = hot('b', { b: loadTermsSuccess });
    jest.spyOn(termsOfServiceFacade, 'isTermsLoaded$', 'get').mockReturnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('--(e|)', { e: true });

    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalledWith(sku, getTermsByCommonTag);
  });

  it('should emit an error if there is an error loading terms', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    customerApiStub.sku$ = hot('-a', { a: 'sku' });
    const termsOfServiceFacadeSpy = jest.spyOn(termsOfServiceFacade, 'getTermsOfService').mockImplementation(() => {});

    actions$ = hot('b', { b: termsError });
    jest.spyOn(termsOfServiceFacade, 'isTermsLoaded$', 'get').mockReturnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('#', null, termsError);
    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });
});
