import { TestBed, inject } from '@angular/core/testing';

import { LicenseAquistionService } from './license-aquistion.service';

describe('LicenseAquistionService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LicenseAquistionService]
    });
  });

  it('should be created', inject([LicenseAquistionService], (service: LicenseAquistionService) => {
    expect(service).toBeTruthy();
  }));
});
