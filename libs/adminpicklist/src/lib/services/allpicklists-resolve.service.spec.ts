import { TestBed, inject } from '@angular/core/testing';

import { AllpicklistsResolveService  } from './allpicklists-resolve.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
let allpicklistsResolveService: AllpicklistsResolveService;
let storeStub: Store<any>;
describe('AllpicklistsService', () => {
  beforeEach(() => {

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        AllpicklistsResolveService,
        { provide: Store, useFactory: () => storeStub },
        {provide: PersistConfigService, useValue: {}}
      ]
    });
    allpicklistsResolveService = TestBed.get(AllpicklistsResolveService);
  });

  it('should be created', inject([AllpicklistsResolveService], (service: AllpicklistsResolveService) => {
    expect(service).toBeTruthy();
  }));
});
