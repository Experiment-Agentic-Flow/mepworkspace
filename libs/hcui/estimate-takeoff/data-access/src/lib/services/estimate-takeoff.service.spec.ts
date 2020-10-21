import { TestBed } from '@angular/core/testing';

import { EstimateTakeoffService } from './estimate-takeoff.service';

describe('EstimateTakeoffService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: EstimateTakeoffService = TestBed.get(EstimateTakeoffService);
    expect(service).toBeTruthy();
  });
});
