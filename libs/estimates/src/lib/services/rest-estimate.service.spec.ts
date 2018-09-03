import { TestBed, inject } from '@angular/core/testing';

import { RestEstimateService } from './rest-estimate.service';

describe('RestEstimateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RestEstimateService]
    });
  });

  it('should be created', inject([RestEstimateService], (service: RestEstimateService) => {
    expect(service).toBeTruthy();
  }));
});
