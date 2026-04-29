import { TestBed } from '@angular/core/testing';
import { LabEqService } from './labeq-service';

describe('LabEqService', () => {
  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: LabEqService = TestBed.inject(LabEqService);
      expect(service).toBeTruthy();
    });
  });

  describe('createRateTableSelected', () => {
    it('should create Rate Table Selected', (done) => {
      const service: LabEqService = TestBed.inject(LabEqService);

      service.createRateTableSelected(true);

      service.isCreateRateTableClicked$.subscribe((res) => {
        expect(res).toBeTruthy();
        done();
      });
    });
  });
});
