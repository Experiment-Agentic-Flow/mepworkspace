import { TestBed } from '@angular/core/testing';

import { TakeoffCalculatorService } from './takeoff-calculator.service';

describe('TakeoffCalculatorService', () => {
  let service: TakeoffCalculatorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TakeoffCalculatorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
