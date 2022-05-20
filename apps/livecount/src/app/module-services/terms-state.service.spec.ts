import { TestBed } from '@angular/core/testing';
import { TermsStateService } from './terms-state.service';
import { of, EMPTY } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

describe('TermsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    logoutStart() {},
    validAuthentication$: EMPTY,
  };
  const customerFacadeStub = <any>{
    sku$: EMPTY,
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        TermsStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: CustomerFacade,
          useFactory: () => customerFacadeStub,
        },
      ],
    })
  );

  it('should return sku$ from CustomerFacade', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    customerFacade.sku$ = of(<string>'sku');

    const subject: TermsStateService = TestBed.inject(TermsStateService);

    const emit = [];
    subject.sku$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<string>'sku');
  });

  it('should log out on logout', () => {
    const subject: TermsStateService = TestBed.inject(TermsStateService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const spy = spyOn(mepAuthenticateFacade, 'logoutStart');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });

  it('should return validAuthentication$ from AuthFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.validAuthentication$ = of(true);

    const subject: TermsStateService = TestBed.inject(TermsStateService);

    const emit = [];
    subject.validAuthentication$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
