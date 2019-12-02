import { TestBed } from '@angular/core/testing';

import { RegionGuardService } from './regionguard.service';

describe('RegionSelectionService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: RegionGuardService = TestBed.get(RegionGuardService);
    expect(service).toBeTruthy();
  });
});
