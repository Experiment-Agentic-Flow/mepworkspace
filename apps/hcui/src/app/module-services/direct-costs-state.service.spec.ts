import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EMPTY, of } from 'rxjs';

import { DirectCostsStateService } from './direct-costs-state.service';

describe('DirectCostStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    get token$() {
      return EMPTY;
    },
  };
  const licenseFacadeStub = <any>{
    get isCHLicenseFlag$() {
      return EMPTY;
    },
    get isUkLicenseFlag$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DirectCostsStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DirectCostsStateService);
    expect(subject).toBeTruthy();
  });

  it('should return currency symbol $ when LicenseFacade.isCHLicenseFlag is false and LicenseFacade.isUkLicenseFlag is false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

    const subject = TestBed.inject(DirectCostsStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('should return currency symbol £ when LicenseFacade.isUkLicenseFlag is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(false));

    const subject = TestBed.inject(DirectCostsStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('£');
  });

  it('should return currency symbol CHF when LicenseFacade.isCHLicenseFlag is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(true));

    const subject = TestBed.inject(DirectCostsStateService);

    const result = [];
    subject.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('CHF');
  });

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(DirectCostsStateService);

    expect(subject.alive).toBeTruthy();

    subject.ngOnDestroy();

    expect(subject.alive).toBeFalsy();
  });
});
