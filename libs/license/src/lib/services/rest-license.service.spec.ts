import { TestBed, inject } from '@angular/core/testing';

import { RestLicenseService } from './rest-license.service';

describe('RestLicenseService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RestLicenseService]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});
