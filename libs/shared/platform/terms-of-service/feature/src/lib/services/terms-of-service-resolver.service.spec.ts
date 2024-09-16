import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { TermsOfServiceResolverService } from './terms-of-service-resolver.service';
import { TermsOfServiceFacade, loadTermsSuccess, termsError } from '@hcworkspace/shared/platform/terms-of-service/data-access';

describe('Terms Of Service Resolver Service', () => {
  let subject: TermsOfServiceResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const termsOfServiceFacade: TermsOfServiceFacade = <any>{
      getTermsOfService() {},
      get isTermsLoaded$() {
        return;
      },
      get sku$() {
        return;
      }
    };
    const storeStub = {
      dispatch() {}
    };

    TestBed.configureTestingModule({
      providers: [
        TermsOfServiceResolverService,
        { provide: TermsOfServiceFacade, useFactory: () => termsOfServiceFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject).toBeTruthy();
  });

  it('should load terms by sku with getTermsByCommonTag set to true when the parameter is not set on route', () => {
    const sku = 'sku';
    const getTermsByCommonTag = true;

    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    jest.spyOn(termsOfServiceFacade, 'sku$', 'get').mockReturnValue(hot('-a', { a: sku }));

    const termsOfServiceFacadeSpy = jest.spyOn(termsOfServiceFacade, 'getTermsOfService');

    actions$ = hot('b', { b: loadTermsSuccess });

    jest.spyOn(termsOfServiceFacade, 'isTermsLoaded$', 'get').mockReturnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('--(e|)', { e: true });

    subject = TestBed.inject(TermsOfServiceResolverService);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalledWith(sku, getTermsByCommonTag);
  });

  it('should load terms by sku with the value of getTermsByCommonTag set from route', () => {
    const sku = 'sku';
    const getTermsByCommonTag = false;
    const route = <any>{
      data: {
        getTermsByCommonTag: getTermsByCommonTag
      }
    };

    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    jest.spyOn(termsOfServiceFacade, 'sku$', 'get').mockReturnValue(hot('-a', { a: sku }));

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
    jest.spyOn(termsOfServiceFacade, 'sku$', 'get').mockReturnValue(hot('-a', { a: 'sku' }));

    const termsOfServiceFacadeSpy = jest.spyOn(termsOfServiceFacade, 'getTermsOfService').mockImplementation(() => {});

    actions$ = hot('b', { b: termsError });

    jest.spyOn(termsOfServiceFacade, 'isTermsLoaded$', 'get').mockReturnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('#', null, termsError);
    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });
});
