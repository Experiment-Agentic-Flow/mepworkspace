import { TestBed } from '@angular/core/testing';

import { SharedEstimateService } from './shared-estimate.service';

describe('SharedEstimateService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SharedEstimateService = TestBed.get(SharedEstimateService);
    expect(service).toBeTruthy();
  });
});
