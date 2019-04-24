import { TestBed } from '@angular/core/testing';

import { FinalpricingResolverService } from './finalpricing-resolver.service';

describe('FinalpricingResolverService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: FinalpricingResolverService = TestBed.get(FinalpricingResolverService);
    expect(service).toBeTruthy();
  });
});
