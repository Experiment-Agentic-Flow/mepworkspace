import { TestBed, inject } from '@angular/core/testing';

import { DrawingService } from './drawings.service';

describe('DrawingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DrawingService]
    });
  });

  it('should be created', inject([DrawingService], (service: DrawingService) => {
    expect(service).toBeTruthy();
  }));
});
