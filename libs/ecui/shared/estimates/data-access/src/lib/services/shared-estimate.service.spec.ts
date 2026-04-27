import { TestBed } from '@angular/core/testing';
import { SharedEstimateService } from './shared-estimate.service';

describe('SharedEstimateService', () => {
  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: SharedEstimateService = TestBed.inject(SharedEstimateService);
      expect(service).toBeTruthy();
      service.setEstimate(undefined);
      //service.setEstimates([]);
      service.selectEstimate('1');
      service.updateEstimateName('1', 'name');
    });
  });
});
