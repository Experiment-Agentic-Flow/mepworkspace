import { TestBed, inject } from '@angular/core/testing';

import { ManufacturersResolveService } from './manufacturers-resolve.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
let manufacturersResolveService: ManufacturersResolveService;
describe('ManufacturersResolveService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
     providers: [ManufacturersResolveService,
      {provide: PersistConfigService, useValue: {}}
    ]
  });
  manufacturersResolveService = TestBed.get(ManufacturersResolveService);
  });

  it('should be created', inject([ManufacturersResolveService], (service: ManufacturersResolveService) => {
    expect(service).toBeTruthy();
  }));
});
