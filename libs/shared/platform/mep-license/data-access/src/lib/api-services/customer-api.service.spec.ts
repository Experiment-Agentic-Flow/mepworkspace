import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { CustomerApiService } from './customer-api.service';

describe('CustomerApiService ', () => {
  let customerFacade: CustomerFacade;

  let customerSubject: BehaviorSubject<any>;

  beforeEach(() => {
    customerSubject = new BehaviorSubject(<any>{ accountId: '1234', accountName: 'Acme Inc' });
    customerFacade = MockService(CustomerFacade, {
      customer$: customerSubject.asObservable(),
      customerSelected: <any>(() => true),
      selectedCustomerId$: of('5678'),
      sku$: of('SKU-001'),
    });
    TestBed.configureTestingModule({
      providers: [CustomerApiService, { provide: CustomerFacade, useValue: customerFacade }],
    });
  });

  describe('customer', () => {
    it('should convert customerFacade.customer$ to a signal', () => {
      const service = TestBed.inject(CustomerApiService);

      expect(service.customer()).toEqual(expect.objectContaining({ accountId: '1234' }));
    });
  });

  describe('selectedCustomerId', () => {
    it('should convert customerFacade.selectedCustomerId$ to a signal', () => {
      const service = TestBed.inject(CustomerApiService);

      expect(service.selectedCustomerId()).toEqual('5678');
    });
  });

  describe('customerSelected', () => {
    it('should expose customerSelected signal value from facade', () => {
      const service = TestBed.inject(CustomerApiService);
      expect(service.customerSelected()).toBe(true);
    });
  });

  describe('sku$', () => {
    it('should expose sku$ from facade', (done) => {
      const service = TestBed.inject(CustomerApiService);
      service.sku$.subscribe((sku) => {
        expect(sku).toBe('SKU-001');
        done();
      });
    });
  });

  describe('companyName', () => {
    it('should expose companyName$ from customer accountName', () => {
      const service = TestBed.inject(CustomerApiService);

      service.companyName$.subscribe((companyName) => {
        expect(companyName).toBe('Acme Inc');
      });
    });
  });

  describe('reactive customer signal updates', () => {
    it('should update customer signal when facade.customer$ emits new value', () => {
      const service = TestBed.inject(CustomerApiService);
      expect(service.customer()).toEqual(expect.objectContaining({ accountId: '1234' }));
      customerSubject.next({ accountId: '9999' });
      expect(service.customer()).toEqual({ accountId: '9999' });
    });
  });

   describe('customerId$', () => {
    ['org-id-1', 'org-id-2'].forEach((value) =>
      it(`should provide value (${value}) in accessToken$`, () => {
        const customerFacadeStub = TestBed.inject(CustomerFacade) as CustomerFacade;
        customerFacadeStub.customer$ = of(<any>{ accountId: value })
        const subject = TestBed.inject(CustomerApiService);
        subject.customerId$.subscribe((customerId) => expect(customerId).toEqual(value));
      })
    );
  });
});
