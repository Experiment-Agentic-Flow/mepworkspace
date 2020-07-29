import { TestBed, inject } from '@angular/core/testing';

import { ManufacturersResolveService } from './manufacturers-resolve.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

describe('ManufacturersResolveService', () => {
  beforeEach(() => {
    const piclistServiceStub = <any>{
      getManufacturers() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ManufacturersResolveService, { provide: PicklistService, useFactory: () => piclistServiceStub }]
    });
  });

  it('should be created', inject([ManufacturersResolveService], (service: ManufacturersResolveService) => {
    expect(service).toBeTruthy();
  }));
});
