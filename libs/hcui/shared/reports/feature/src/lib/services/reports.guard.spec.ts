import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { ReportsGuard } from './reports.guard';

describe('ReportsGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => ReportsGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
