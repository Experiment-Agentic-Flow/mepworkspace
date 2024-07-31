import { TestBed } from '@angular/core/testing';

import { AcrylicSurfaceService } from './acrylic-surface.service';

describe('AcrylicSurfaceService', () => {
  let service: AcrylicSurfaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AcrylicSurfaceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
