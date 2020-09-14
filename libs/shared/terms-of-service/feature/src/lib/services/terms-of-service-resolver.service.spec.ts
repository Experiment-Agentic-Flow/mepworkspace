import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';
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

    subject = TestBed.inject(TermsOfServiceResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should load terms', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    spyOnProperty(termsOfServiceFacade, 'sku$').and.returnValue(hot('-a', { a: 'sku' }));
    const termsOfServiceFacadeSpy = spyOn(termsOfServiceFacade, 'getTermsOfService').and.callFake(() => {});

    actions$ = hot('b', { b: loadTermsSuccess });

    spyOnProperty(termsOfServiceFacade, 'isTermsLoaded$').and.returnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('--(e|)', { e: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });

  it('should emit an error if there is an error loading terms', () => {
    const termsOfServiceFacade = TestBed.inject(TermsOfServiceFacade);
    spyOnProperty(termsOfServiceFacade, 'sku$').and.returnValue(hot('-a', { a: 'sku' }));

    const termsOfServiceFacadeSpy = spyOn(termsOfServiceFacade, 'getTermsOfService').and.callFake(() => {});

    actions$ = hot('b', { b: termsError });

    spyOnProperty(termsOfServiceFacade, 'isTermsLoaded$').and.returnValue(hot('-cd', { c: false, d: true }));

    const expected$ = hot('#', null, termsError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(termsOfServiceFacadeSpy).toHaveBeenCalled();
  });
});
