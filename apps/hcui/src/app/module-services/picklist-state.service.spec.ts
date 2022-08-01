import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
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

    let isUkLicenseFlag, isCHLicenseFlag;
    subject.isUkLicenseFlag$.subscribe((res) => (isUkLicenseFlag = res));
    subject.isCHLicenseFlag$.subscribe((res) => (isCHLicenseFlag = res));

    expect(isUkLicenseFlag).toBeTruthy();
    expect(isCHLicenseFlag).toBeFalsy();
  });

  it('should return CH License flag as true & UK License flag as false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'isCHLicenseFlag$').and.returnValue(of(true));
    spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));
    const subject = TestBed.inject(PickListStateService);

    let isUkLicenseFlag, isCHLicenseFlag;
    subject.isUkLicenseFlag$.subscribe((res) => (isUkLicenseFlag = res));
    subject.isCHLicenseFlag$.subscribe((res) => (isCHLicenseFlag = res));

    expect(isUkLicenseFlag).toBeFalsy();
    expect(isCHLicenseFlag).toBeTruthy();
  });
});
