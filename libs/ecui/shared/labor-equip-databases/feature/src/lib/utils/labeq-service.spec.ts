import { TestBed } from '@angular/core/testing';
import { LabEqService } from './labeq-service';

describe('LabEqService', () => {
  it('should be created', () => {
    const service: LabEqService = TestBed.inject(LabEqService);
    expect(service).toBeTruthy();
  });

  it('should create Rate Table Selected', (done) => {
    const service: LabEqService = TestBed.inject(LabEqService);

    service.createRateTableSelected(true);

    service.isCreateRateTableClicked$.subscribe((res) => {
      expect(res).toBeTruthy();
      done();
    });
  });
});
