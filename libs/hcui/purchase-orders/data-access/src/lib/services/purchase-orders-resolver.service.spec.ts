import { TestBed } from '@angular/core/testing';

import { PurchaseOrdersResolverService } from './purchase-orders-resolver.service';

describe('PurchaseOrdersResolverService', () => {
  let service: PurchaseOrdersResolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PurchaseOrdersResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
