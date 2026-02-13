import { TestBed } from '@angular/core/testing';

import { CostAllocationResolverService } from './cost-allocation-resolver.service';

describe('CostAllocationResolverService', () => {
  let service: CostAllocationResolverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CostAllocationResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
