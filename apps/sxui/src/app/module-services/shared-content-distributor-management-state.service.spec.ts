import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedContentDistributorManagementStateService } from './shared-content-distributor-management-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MockService } from 'ng-mocks';

describe('SharedContentDistributorManagementStateService', () => {
  beforeEach(() => {
    const CustomerFacadeStub = <any>{
      selectedCustomer$: of(),
    };

    const applicationSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      region$: EMPTY,
    });

    const licenseFacadeStub = <any>{
      featureFlagData$: of({ SX_DEV_SendERP: true }),
    };


    TestBed.configureTestingModule({
      providers: [
        SharedContentDistributorManagementStateService,
        { provide: CustomerFacade, useFactory: () => CustomerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentDistributorManagementStateService);
    expect(subject).toBeTruthy();
  });

  describe('companyName$', () => {
    it('should provide the companyName', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectedCustomer$ = of(<any>{ accountName: 'accountName' });

      const subject = TestBed.inject(SharedContentDistributorManagementStateService);
      const emits = [];
      subject.companyName$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('accountName');
    });

    it('should provide undefined companyName$ when customer is undefined', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectedCustomer$ = of(null);

      const subject = TestBed.inject(SharedContentDistributorManagementStateService);
      const emits = [];
      subject.companyName$.subscribe((e) => emits.push(e));

      expect(emits[0]).toBeUndefined();
    });
  });

  describe('countryCode$', () => {
    it('should provide the countryCode for US Region', () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = of('US');

      const subject = TestBed.inject(SharedContentDistributorManagementStateService);
      const emits = [];
      subject.countryCode$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('US');
    });

    it('should provide the countryCode for UK Region', () => {
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.region$ = of('UK');

      const subject = TestBed.inject(SharedContentDistributorManagementStateService);
      const emits = [];
      subject.countryCode$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('GB');
    });
  });

  describe('isSendToERPEnabled$', () => {
    it('should provide true when SX_DEV_SendERP is true', () => {
      const ordersFeatureStateService = TestBed.inject(SharedContentDistributorManagementStateService);
      const licenseFacadeStub = TestBed.inject(LicenseFacade);
      licenseFacadeStub.featureFlagData$ = of(<any>{ SX_DEV_SendERP: true });
      ordersFeatureStateService.isSendToERPEnabled$.subscribe((data) => {
        expect(data).toBeTruthy();
      });
    });
  });
});
