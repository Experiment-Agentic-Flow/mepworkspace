import { TestBed } from '@angular/core/testing';

import { SymbolPointsService } from './symbol-points.service';

describe('SymbolPointsService', () => {
  let service: SymbolPointsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SymbolPointsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
