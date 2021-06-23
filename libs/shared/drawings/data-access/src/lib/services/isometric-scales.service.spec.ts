import { TestBed } from '@angular/core/testing';

import { IsometricScalesService } from './isometric-scales.service';

describe('IsometricScalesService', () => {
  let service: IsometricScalesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IsometricScalesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
