import { TestBed } from '@angular/core/testing';

import { BreakdownResolverService } from './breakdown-resolver.service';

describe('BreakdownResolverService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: BreakdownResolverService = TestBed.get(BreakdownResolverService);
    expect(service).toBeTruthy();
  });
});
