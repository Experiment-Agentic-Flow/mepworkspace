import { TestBed } from '@angular/core/testing';

import { CostlibraryService } from './costlibrary.service';

describe('CostlibraryService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: CostlibraryService = TestBed.get(CostlibraryService);
    expect(service).toBeTruthy();
  });
});
