import { TestBed } from '@angular/core/testing';

import { PublicService } from './public.service';

describe('PublicService', () => {
  let service: PublicService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PublicService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should output expected boolean from showManufacturerFeature after calling setShowManufacturerFeature', () => {
    service.setShowManufacturerFeature(true);
    expect(service.showManufacturerFeature).toEqual(true);

    service.setShowManufacturerFeature(false);
    expect(service.showManufacturerFeature).toEqual(false);
  });
});
