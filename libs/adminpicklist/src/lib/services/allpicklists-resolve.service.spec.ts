import { TestBed, inject } from '@angular/core/testing';

import { AllpicklistsResolveService as AllpicklistsResolveService } from './allpicklists-resolve.service';

describe('AllpicklistsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AllpicklistsResolveService]
    });
  });

  it('should be created', inject([AllpicklistsResolveService], (service: AllpicklistsResolveService) => {
    expect(service).toBeTruthy();
  }));
});
