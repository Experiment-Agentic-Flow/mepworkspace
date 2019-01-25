import { TestBed, inject } from '@angular/core/testing';

import { RestLicenseService } from './rest-license.service';
import { LicenseConfigService } from '../../../../../license/src/lib/config/services/license-config.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('RestLicenseService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [RestLicenseService,
      { provide: LicenseConfigService,
        useValue: {}}
       ]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});
