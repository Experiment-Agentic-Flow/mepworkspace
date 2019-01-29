import { TestBed, inject } from '@angular/core/testing';

import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('RestLicenseService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [{ provide: RestLicenseService, useFactory: () => ({}) }]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));
});
