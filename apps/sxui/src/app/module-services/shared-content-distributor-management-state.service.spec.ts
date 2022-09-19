import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedContentDistributorManagementStateService } from './shared-content-distributor-management-state.service';

describe('SharedContentDistributorManagementStateService', () => {
  beforeEach(() => {
    const CustomerFacadeStub = <any>{
      selectedCustomer$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        SharedContentDistributorManagementStateService,
        { provide: CustomerFacade, useFactory: () => CustomerFacadeStub },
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

});
