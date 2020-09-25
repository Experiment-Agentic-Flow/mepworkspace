import { TestBed } from '@angular/core/testing';
import { TermsStateService } from './terms-state.service';
import { LicenseFacade, AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { of, EMPTY } from 'rxjs';

describe('TermsStateService', () => {
  const licenseFacadeStub = <any>{
    featureTerms$: EMPTY
  };
  const authFacadeStub = <any>{
    logout() {},
    validAuthentication$: EMPTY
  };
  const customerFacadeStub = <any>{
    sku$: EMPTY
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        TermsStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub
        },
        {
          provide: AuthFacade,
          useFactory: () => authFacadeStub
        },
        {
          provide: CustomerFacade,
          useFactory: () => customerFacadeStub
        }
      ]
    })
  );

  it('should return featureTerms$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureTerms$ = of(<boolean>true);

    const subject: TermsStateService = TestBed.inject(TermsStateService);

    const emit = [];
    subject.featureTerms$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<boolean>true);
  });

  it('should return sku$ from CustomerFacade', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    customerFacade.sku$ = of(<string>'sku');

    const subject: TermsStateService = TestBed.inject(TermsStateService);

    const emit = [];
    subject.sku$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(<string>'sku');
  });

  it('should log out on logout', () => {
    const subject: TermsStateService = TestBed.inject(TermsStateService);
    const auth = TestBed.inject(AuthFacade);
    const spy = spyOn(auth, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });

  it('should return validAuthentication$ from AuthFacade', () => {
    const authFacade: AuthFacade = TestBed.inject(AuthFacade);
    authFacade.validAuthentication$ = of(true);

    const subject: TermsStateService = TestBed.inject(TermsStateService);

    const emit = [];
    subject.validAuthentication$.subscribe(result => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
