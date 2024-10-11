import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { connectLicenseGuard } from './connect-license.guard';

describe('connectLicenseGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => connectLicenseGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
