import { TestBed } from '@angular/core/testing';
import { SharedEstimateService } from './shared-estimate.service';

describe('SharedEstimateService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: SharedEstimateService = TestBed.inject(SharedEstimateService);
    expect(service).toBeTruthy();
    service.setEstimate(undefined);
    service.setMepEstimate(undefined);
    service.setMepEstimates([]);
    service.selectEstimate('1');
    service.updateEstimateName('1', 'name');
  });
});
