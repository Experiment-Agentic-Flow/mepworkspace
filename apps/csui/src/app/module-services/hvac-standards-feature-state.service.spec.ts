import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';

import { HvacStandardsFeatureStateService } from './hvac-standards-feature-state.service';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => { }),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('HvacStandardsFeatureStateService', () => {
  const mockCustomer = {accountName: 'DummyCustomerAccountName'};

  beforeEach(() => {
    
    const licenseFacadeStub = <any>{
      featureFlagData$: of(),
    };

    const customerFacadeStub = {
      get customer$() {
        return of(mockCustomer);
      },
    } as CustomerFacade;

    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({});
      },
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        HvacStandardsFeatureStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacStandardsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('customer$', () => {
    it('should provide the customer', () => {
      const subject = TestBed.inject(HvacStandardsFeatureStateService);
      const emits = [];
      subject.customer$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(mockCustomer);
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(HvacStandardsFeatureStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });
});
