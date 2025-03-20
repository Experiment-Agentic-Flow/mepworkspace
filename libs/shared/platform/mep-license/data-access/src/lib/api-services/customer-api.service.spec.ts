import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LicenseApiService } from './license-api.service';
import { CustomerApiService } from './customer-api.service';

describe('CustomerApiService ', () => {
  let customerFacade: CustomerFacade;

  beforeEach(() => {
    customerFacade = MockService(CustomerFacade, {
      customer$: of(<any>{accountId: '1234'}),
      selectedCustomerId$: of('5678')
    });
    TestBed.configureTestingModule({
      providers: [
        CustomerApiService, 
        { provide: CustomerFacade, useValue: customerFacade }
      ],
    });
  });

  describe('customer', () => {
    it('should convert customerFacade.customer$ to a signal', () => {
      const service = TestBed.inject(CustomerApiService);
      
      expect(service.customer()).toEqual({accountId: '1234'});
    });
  });

  describe('selectedCustomerId', () => {
    it('should convert customerFacade.selectedCustomerId$ to a signal', () => {
      const service = TestBed.inject(CustomerApiService);
      
      expect(service.selectedCustomerId()).toEqual('5678');
    });
  });
});
