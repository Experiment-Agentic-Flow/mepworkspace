import { TestBed } from '@angular/core/testing';

import { TakeoffQuantityResultService } from './takeoff-quantity-result.service';

describe('TakeoffQuantityResultService', () => {
  let service: TakeoffQuantityResultService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TakeoffQuantityResultService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
