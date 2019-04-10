import { TestBed } from '@angular/core/testing';

import { SubResolverService } from './sub-resolver.service';

describe('SubResolverService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SubResolverService = TestBed.get(SubResolverService);
    expect(service).toBeTruthy();
  });
});
