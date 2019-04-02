import { TestBed, inject } from '@angular/core/testing';

import { ManufacturersResolveService } from './manufacturers-resolve.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
let manufacturersResolveService: ManufacturersResolveService;
let storeStub: Store<any>;
describe('ManufacturersResolveService', () => {
  beforeEach(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
     providers: [ManufacturersResolveService,
      { provide: Store, useFactory: () => storeStub },
      {provide: PersistConfigService, useValue: {}}
    ]
  });
  manufacturersResolveService = TestBed.get(ManufacturersResolveService);
  });

  it('should be created', inject([ManufacturersResolveService], (service: ManufacturersResolveService) => {
    expect(service).toBeTruthy();
  }));
});
