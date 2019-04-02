import { TestBed } from '@angular/core/testing';

import { LaborResolverService } from './labor-resolver.service';

describe('LaborResolverService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LaborResolverService = TestBed.get(LaborResolverService);
    expect(service).toBeTruthy();
  });
});
