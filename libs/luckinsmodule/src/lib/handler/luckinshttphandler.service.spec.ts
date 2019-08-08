import { TestBed } from '@angular/core/testing';

import { LuckinshttphandlerService } from './luckinshttphandler.service';

describe('LuckinshttphandlerService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: LuckinshttphandlerService = TestBed.get(LuckinshttphandlerService);
    expect(service).toBeTruthy();
  });
});
