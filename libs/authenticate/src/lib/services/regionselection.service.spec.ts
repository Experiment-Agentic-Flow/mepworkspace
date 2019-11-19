import { TestBed } from '@angular/core/testing';

import { RegionSelectionService } from './regionselection.service';

describe('RegionSelectionService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: RegionSelectionService = TestBed.get(RegionSelectionService);
    expect(service).toBeTruthy();
  });
});
