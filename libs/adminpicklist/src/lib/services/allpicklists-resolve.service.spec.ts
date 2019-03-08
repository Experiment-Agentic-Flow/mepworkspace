import { TestBed, inject } from '@angular/core/testing';

import { AllpicklistsResolveService as AllpicklistsResolveService } from './allpicklists-resolve.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
let allpicklistsResolveService: AllpicklistsResolveService;
describe('AllpicklistsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        AllpicklistsResolveService,
        {provide: PersistConfigService, useValue: {}}
      ]
    });
    allpicklistsResolveService = TestBed.get(AllpicklistsResolveService);
  });

  it('should be created', inject([AllpicklistsResolveService], (service: AllpicklistsResolveService) => {
    expect(service).toBeTruthy();
  }));
});
