import { TestBed, inject } from '@angular/core/testing';

import { ManufacturersResolveService } from './manufacturers-resolve.service';

describe('ManufacturersResolveService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ManufacturersResolveService]
    });
  });

  it('should be created', inject([ManufacturersResolveService], (service: ManufacturersResolveService) => {
    expect(service).toBeTruthy();
  }));
});
