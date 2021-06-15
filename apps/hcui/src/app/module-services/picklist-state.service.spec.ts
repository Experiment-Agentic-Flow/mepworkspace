import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EMPTY, of } from 'rxjs';

import { PickListStateService } from './picklist-state.service';

describe('PicklistStateService', () => {
  const licenseFacadeStub = <any>{
    get isCHLicenseFlag$() {
      return EMPTY;
    },
    get isUkLicenseFlag$() {
      return EMPTY;
    },
    get featureNewApplicationNavigation$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PickListStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(PickListStateService);
    expect(subject).toBeTruthy();
  });

  it('should return UK License flag as true & CH License flag as false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(false));
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(true));
    const subject = TestBed.inject(PickListStateService);

    subject.isUkLicenseFlag$.subscribe((res) => expect(res).toBeTruthy);
    subject.isCHLicenseFlag$.subscribe((res) => expect(res).toBeFalsy);
  });

  it('should return CH License flag as true & UK License flag as false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));
    const subject = TestBed.inject(PickListStateService);

    subject.isCHLicenseFlag$.subscribe((res) => expect(res).toBeTruthy);
    subject.isUkLicenseFlag$.subscribe((res) => expect(res).toBeFalsy);
  });

  it('should return featureNewApplicationNavigation$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const results = [];
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    const subject = TestBed.inject(PickListStateService);

    subject.featureNewApplicationNavigation$.subscribe((res) => results.push(res));

    expect(results[0]).toEqual(true);
  });
});
