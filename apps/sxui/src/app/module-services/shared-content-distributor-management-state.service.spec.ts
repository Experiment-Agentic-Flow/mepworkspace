import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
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

    TestBed.configureTestingModule({
      providers: [
        SharedContentDistributorManagementStateService,
        { provide: CustomerFacade, useFactory: () => CustomerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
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
});
