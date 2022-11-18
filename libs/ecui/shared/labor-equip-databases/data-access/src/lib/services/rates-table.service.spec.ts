import { TestBed } from '@angular/core/testing';

import { RatesTableService } from './rates-table.service';

describe('RatesTableService', () => {
  let service: RatesTableService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RatesTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
