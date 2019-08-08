import { TestBed } from '@angular/core/testing';

import { LuckinshttpinterceptorhandlerService } from './luckinshttpinterceptorhandler.service';

describe('LuckinshttpinterceptorhandlerService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LuckinshttpinterceptorhandlerService = TestBed.get(LuckinshttpinterceptorhandlerService);
    expect(service).toBeTruthy();
  });
});
