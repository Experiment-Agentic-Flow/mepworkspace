import { TestBed, async, inject } from '@angular/core/testing';

import { LicenseGuard } from './license-guard.guard';
import { Router } from '@angular/router';

class RouterStub {
  navigate(params) {  }
}

describe('LicenseGuardGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LicenseGuard, {
        provide: Router, useClass: RouterStub 
      }]
    });
  });

  it('should ...', inject([LicenseGuard], (guard: LicenseGuard) => {
    expect(guard).toBeTruthy();
  }));
});
