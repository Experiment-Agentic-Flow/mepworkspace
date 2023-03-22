import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';

import { HvacSpecificationsFeatureStateService } from './hvac-specifications-feature-state.service';

describe('HvacSpecificationsFeatureStateService', () => {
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
        HvacSpecificationsFeatureStateService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HvacSpecificationsFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('customer$', () => {
    it('should provide the customer', () => {
      const subject = TestBed.inject(HvacSpecificationsFeatureStateService);
      const emits = [];
      subject.customer$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(mockCustomer);
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(HvacSpecificationsFeatureStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('enableShowSiteUnderConstruction', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CSUI_ShowSiteUnderConstruction: value } });
        const subject = TestBed.inject(HvacSpecificationsFeatureStateService);
        expect(subject.featureShowSiteUnderConstruction$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
