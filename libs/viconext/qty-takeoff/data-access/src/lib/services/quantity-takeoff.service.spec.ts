import { TestBed } from '@angular/core/testing';

import { QuantityTakeoffService } from './quantity-takeoff.service';

describe('QuantityTakeoffService', () => {
  let service: QuantityTakeoffService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QuantityTakeoffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
