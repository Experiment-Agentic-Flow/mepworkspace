import { TestBed, inject } from '@angular/core/testing';

import { RestLicenseService } from './rest-license.service';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '@hcworkspace/persist';

describe('RestLicenseService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RestLicenseService, { provide: PersistConfigService, useValue: { }}]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});
