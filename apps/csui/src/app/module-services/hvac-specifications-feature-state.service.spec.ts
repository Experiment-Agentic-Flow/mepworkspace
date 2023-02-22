import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { HvacSpecificationsFeatureStateService } from './hvac-specifications-feature-state.service';

describe('HvacSpecificationsFeatureStateService', () => {
  const mockCustomer = {accountName: 'DummyCustomerAccountName'};

  beforeEach(() => {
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
});
