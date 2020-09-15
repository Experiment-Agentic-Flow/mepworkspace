import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { EMPTY, Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { TermsOfServiceResolverService } from './terms-of-service-resolver.service';
import { TermsOfServiceFacade, loadTermsSuccess, termsError } from '@hcworkspace/shared/terms-of-service/data-access';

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
      },
      get featureTerms$() {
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

  it('should load terms when featureTerms$ is true', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    spyOnProperty(termsOfServiceFacade, 'sku$').and.returnValue(hot('-a', { a: 'sku' }));
    spyOnProperty(termsOfServiceFacade, 'featureTerms$').and.returnValue(of(true));

    const termsOfServiceFacadeSpy = spyOn(termsOfServiceFacade, 'getTermsOfService').and.callFake(() => {});

    actions$ = hot('b', { b: loadTermsSuccess });

    spyOnProperty(termsOfServiceFacade, 'isTermsLoaded$').and.returnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('--(e|)', { e: true });

    subject = TestBed.inject(TermsOfServiceResolverService);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });

  it('should not load terms when featureTerms$ is false', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    spyOnProperty(termsOfServiceFacade, 'sku$').and.returnValue(of('sku'));
    spyOnProperty(termsOfServiceFacade, 'featureTerms$').and.returnValue(hot('-a', { a: false }));

    const termsOfServiceFacadeSpy = spyOn(termsOfServiceFacade, 'getTermsOfService').and.callFake(() => {});

    actions$ = hot('b', { b: loadTermsSuccess });

    spyOnProperty(termsOfServiceFacade, 'isTermsLoaded$').and.returnValue(hot('-cd', { c: false, d: false }));

    const expected$ = hot('--(e|))', { e: false });

    subject = TestBed.inject(TermsOfServiceResolverService);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).not.toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading terms', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    spyOnProperty(termsOfServiceFacade, 'sku$').and.returnValue(hot('-a', { a: 'sku' }));
    spyOnProperty(termsOfServiceFacade, 'featureTerms$').and.returnValue(of(true));

    const termsOfServiceFacadeSpy = spyOn(termsOfServiceFacade, 'getTermsOfService').and.callFake(() => {});

    actions$ = hot('b', { b: termsError });

    spyOnProperty(termsOfServiceFacade, 'isTermsLoaded$').and.returnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('#', null, termsError);
    subject = TestBed.inject(TermsOfServiceResolverService);
    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });
});
