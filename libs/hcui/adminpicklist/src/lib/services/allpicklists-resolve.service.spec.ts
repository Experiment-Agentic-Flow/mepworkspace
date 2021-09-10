import { TestBed, inject } from '@angular/core/testing';

import { AllpicklistsResolveService } from './allpicklists-resolve.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PicklistService } from '@hcworkspace/hcui/picklist/data-access';

describe('AllpicklistsService', () => {
  beforeEach(() => {
    const piclistServiceStub = <any>{
      getSeedPicklists() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AllpicklistsResolveService, { provide: PicklistService, useFactory: () => piclistServiceStub }]
    });
  });

  it('should be created', inject([AllpicklistsResolveService], (service: AllpicklistsResolveService) => {
    expect(service).toBeTruthy();
  }));
});
