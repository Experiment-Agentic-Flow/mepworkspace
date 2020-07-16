import { TestBed, inject } from '@angular/core/testing';

import { ManufacturersResolveService } from './manufacturers-resolve.service';
import { PersistConfigService, ItemService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { MepFeatureConfigService } from 'libs/mepfeature/src/lib/config/MepFeatureConfigService';
let manufacturersResolveService: ManufacturersResolveService;
let storeStub: Store<any>;
describe('ManufacturersResolveService', () => {
  beforeEach(() => {

    const logsFacade: LogsFacade = <any> {
      get allLogs$() {return;},
      loadUserLogs() {},
      saveLog(op, msg) {}
    }

    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
     providers: [ManufacturersResolveService,
      { provide: Store, useFactory: () => storeStub },
      { provide: LogsFacade, useFactory: () => logsFacade},
      {provide: PersistConfigService, useValue: {}},
       { provide: MepFeatureConfigService, useValue: {} },
       { provide: ItemService, useValue: {} }
    ]
  });
  manufacturersResolveService = TestBed.get(ManufacturersResolveService);
  });

  it('should be created', inject([ManufacturersResolveService], (service: ManufacturersResolveService) => {
    expect(service).toBeTruthy();
  }));
});
