import { TestBed, async, inject } from '@angular/core/testing';

import { LicenseGuard } from './license-guard.guard';

describe('LicenseGuardGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LicenseGuard]
    });
  });

  it('should ...', inject([LicenseGuard], (guard: LicenseGuard) => {
    expect(guard).toBeTruthy();
  }));
});
