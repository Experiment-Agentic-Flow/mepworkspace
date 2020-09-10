import { TestBed } from '@angular/core/testing';
import { TermsStateService } from './terms-state.service';
import { LicenseFacade, AuthFacade } from '@hcworkspace/persist';
import { of, EMPTY } from 'rxjs';

describe('TermsStateService', () => {
  const licenseFacadeStub = <any>{
    featureTerms$: EMPTY
  };
  const authFacadeStub = <any>{
    logout() {}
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

  it('should log out on logout', () => {
    const subject: TermsStateService = TestBed.inject(TermsStateService);
    const auth = TestBed.inject(AuthFacade);
    const spy = spyOn(auth, 'logout');

    subject.logout();
    expect(spy).toHaveBeenCalled();
  });
});
