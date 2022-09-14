import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { SharedContentDistributorManagementStateService } from './shared-content-distributor-management-state.service';

describe('SharedContentDistributorManagementStateService', () => {
  beforeEach(() => {
    const CustomerFacadeStub = <any>{
      selectedCustomer$: EMPTY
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

});
